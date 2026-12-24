#!/usr/bin/env bash
# Frontwarden deploy: pull live -> drift check -> tests -> upload -> verify config -> smoke+latency -> auto-rollback.
# usage: ./deploy.sh frontwarden|frontwarden-monitor|all      (DRY_RUN=1 stops before upload)
# (Workers renamed from unhijack / unhijack-monitor on 2026-12-24; the old names run legacy/proxy.js, see legacy/deploy_legacy.sh)
# Env: CF_ACCOUNT_ID (required), CF_API_TOKEN (optional if a proxy injects auth). See WORKERS.md.
set -euo pipefail
cd "$(dirname "$0")"
ACCOUNT="${CF_ACCOUNT_ID:?set CF_ACCOUNT_ID (Cloudflare account id, see WORKERS.md)}"
API="https://api.cloudflare.com/client/v4/accounts/$ACCOUNT"
AUTH=(); [[ -n "${CF_API_TOKEN:-}" ]] && AUTH=(-H "Authorization: Bearer $CF_API_TOKEN")
TS=$(date -u +%Y%m%dT%H%M%SZ)
TARGETS=("$@"); [[ ${#TARGETS[@]} -eq 0 ]] && { echo "usage: $0 frontwarden|frontwarden-monitor|all"; exit 2; }
[[ "${TARGETS[0]}" == all ]] && TARGETS=(frontwarden-monitor frontwarden)

cf() { curl -sS --fail-with-body "${AUTH[@]}" "$@"; }
die() { echo "ABORT: $*" >&2; exit 1; }

pull_live() { # $1 name $2 dir
  local n=$1 d=$2; mkdir -p "$d"
  cf -D "$d/content.h" "$API/workers/scripts/$n/content/v2" -o "$d/content.raw"
  python3 - "$d" <<'PY'
import sys, email, pathlib
from email import policy
d = pathlib.Path(sys.argv[1]); h = (d/"content.h").read_text()
ct = [l for l in h.splitlines() if l.lower().startswith("content-type")][-1].split(":", 1)[1].strip()
msg = email.message_from_bytes(b"Content-Type: " + ct.encode() + b"\r\n\r\n" + (d/"content.raw").read_bytes(), policy=policy.default)
parts = list(msg.iter_parts())
if len(parts) != 1: sys.exit(f"expected 1 module part, got {len(parts)}: re-check deploy format")
(d/"worker.js").write_bytes(parts[0].get_payload(decode=True))
PY
  rm -f "$d/content.raw"
  # settings: keep only names/types (plain_text values are not written to disk)
  cf "$API/workers/scripts/$n/settings" | jq '.result | {compatibility_date, compatibility_flags, bindings: [.bindings[] | {type, name, namespace_id}] | sort_by(.name), placement, logpush, tail_consumers, observability}' > "$d/settings.json"
  cf "$API/workers/scripts/$n/schedules" | jq '[.result.schedules[].cron] | sort' > "$d/schedules.json"
  cf "$API/workers/scripts/$n/deployments" | jq '.result.deployments[0]' > "$d/deployment.json"
}

binding_hash() { # $1 name $2 version: hash of binding names/types/plain values (values never printed)
  cf "$API/workers/scripts/$1/versions/$2" | jq -r '[.result.resources.bindings[] | {name,type,h:(.text // .namespace_id // "")}] | sort_by(.name) | map(.name+":"+.type+":"+.h) | join("\n")' | sha256sum | cut -d' ' -f1
}
active_version() { jq -r '.versions | if length==1 then .[0].version_id else error("split deployment: refuse") end' "$1/deployment.json"; }

rollback() { # $1 name $2 version
  echo "!! ROLLING BACK $1 to $2"
  cf -X POST "$API/workers/scripts/$1/deployments" -H 'content-type: application/json' \
     --data "{\"strategy\":\"percentage\",\"versions\":[{\"version_id\":\"$2\",\"percentage\":100}],\"annotations\":{\"workers/message\":\"auto-rollback $TS\"}}" | jq -c '{success, id: .result.id}'
}

# ---------------------------------------------------------------- 1. pull + drift check
# NOTE: Cloudflare's content API returns the LATEST UPLOADED version, which differs from the ACTIVE one after a
# rollback. So the live code is identified by version id: releases/<name>/<version_id>.js holds every version we know.
known_file() { local f="releases/$1/$2.js"; [[ -f "$f" ]] && echo "$f"; }
for n in "${TARGETS[@]}"; do
  L="live/$TS/$n"; pull_live "$n" "$L"
  ACTIVE=$(active_version "$L")
  LATEST=$(cf "$API/workers/scripts/$n/versions" | jq -r '.result.items[0].id')
  if [[ "$ACTIVE" == "$LATEST" ]]; then
    KF=$(known_file "$n" "$ACTIVE") || die "$n: active version $ACTIVE is unknown (deployed outside deploy.sh?). Review $L/worker.js; if intended, save it as releases/$n/$ACTIVE.js and as baseline/$n/worker.js, re-run patches/apply_fixes.py, test, then deploy."
    cmp -s "$KF" "$L/worker.js" || die "$n: LIVE CODE DRIFTED: content of active version $ACTIVE differs from $KF."
  else
    KF=$(known_file "$n" "$ACTIVE") || die "$n: active version $ACTIVE (not the latest upload $LATEST) is unknown; cannot verify live code."
    echo "$n: active $ACTIVE is a rollback target (latest upload $LATEST is inactive); live code = $KF"
    cp "$KF" "$L/worker.js"
  fi
  if [[ -f "state/$n.settings.json" ]]; then diff -q <(jq -S . "$L/settings.json") <(jq -S . "state/$n.settings.json") >/dev/null || die "$n: live bindings/settings changed since last deploy; review $L/settings.json"; fi
  echo "$n: live = known version $ACTIVE ($(sha256sum "$L/worker.js" | cut -c1-12))"
  # secrets must stay secret_text (WEBHOOK_SECRET was plain_text until 2026-12-13); names/types only, never values
  for s in $(jq -r --arg n "$n" '.[$n][]?' secret_bindings.json); do
    t=$(jq -r --arg s "$s" '.bindings[] | select(.name==$s) | .type' "$L/settings.json")
    [[ "$t" == secret_text ]] || die "$n: binding $s is '${t:-missing}', must be secret_text (secret_bindings.json). Fix it in Cloudflare first; deploy.sh never changes bindings."
  done
done

# ---------------------------------------------------------------- 2. tests (hard gate)
for n in frontwarden frontwarden-monitor; do sed 's#^import { connect } from "cloudflare:sockets";#const connect=null;#' "src/$n/worker.js" > "/tmp/fwchk-$n.mjs"; node --check "/tmp/fwchk-$n.mjs" || die "syntax error in src/$n/worker.js"; done
node --test test/*.test.mjs 2>&1 | tee "/tmp/fw-test-$TS.log" | grep -E '^# (tests|pass|fail)'
grep -q '^# fail 0' "/tmp/fw-test-$TS.log" || die "tests failed; not deploying (see /tmp/fw-test-$TS.log)"

# ---------------------------------------------------------------- 3. pre-deploy latency baseline
export FW_REQUIRE_BINDING_CHECK=1 CF_ACCOUNT_ID="$ACCOUNT"
./smoke.sh pre > "live/$TS/smoke-pre.json" || echo "warn: pre-deploy smoke had failures (recorded)"
[[ -n "${DRY_RUN:-}" ]] && { echo "DRY_RUN: stopping before upload"; exit 0; }

# ---------------------------------------------------------------- 4. upload, verify config, smoke, rollback
for n in "${TARGETS[@]}"; do
  L="live/$TS/$n"
  [[ "$(sha256sum "$L/worker.js" | cut -d' ' -f1)" == "$(sha256sum "src/$n/worker.js" | cut -d' ' -f1)" ]] && continue
  PREV=$(active_version "$L"); echo "$n: rollback target = $PREV"
  META=$(jq -c '{main_module:"worker.js", compatibility_date, compatibility_flags, keep_bindings: ([.bindings[].type] | unique), bindings: []}' "$L/settings.json")
  RES=$(cf -X PUT "$API/workers/scripts/$n" -F "metadata=$META;type=application/json" -F "worker.js=@src/$n/worker.js;type=application/javascript+module") || { echo "$RES"; die "$n upload failed (nothing changed)"; }
  echo "$RES" | jq -c '{success, errors}'
  A="live/$TS/$n-after"; pull_live "$n" "$A"; NEWV=$(active_version "$A")
  OK=1
  diff <(jq -S . "$L/settings.json") <(jq -S . "$A/settings.json") || { echo "bindings/settings differ after upload"; OK=0; }
  diff "$L/schedules.json" "$A/schedules.json" || { echo "cron schedules differ after upload"; OK=0; }
  cmp -s "$A/worker.js" "src/$n/worker.js" || { echo "deployed code != src"; OK=0; }
  [[ "$(binding_hash "$n" "$PREV")" == "$(binding_hash "$n" "$NEWV")" ]] || { echo "binding values differ from previous version"; OK=0; }
  if [[ $OK == 1 ]]; then sleep 8; ./smoke.sh post "live/$TS/smoke-pre.json" "$n" > "live/$TS/smoke-post-$n.json" || OK=0; cat "live/$TS/smoke-post-$n.json" | jq -c '.failures'; fi
  if [[ $OK != 1 ]]; then
    mkdir -p "releases/$n"; cp "src/$n/worker.js" "releases/$n/$NEWV.js.rejected"; rollback "$n" "$PREV"; sleep 8; ./smoke.sh post "live/$TS/smoke-pre.json" "$n" > "live/$TS/smoke-rollback-$n.json" || true
    echo "{\"ts\":\"$TS\",\"worker\":\"$n\",\"result\":\"rolled_back\",\"bad_version\":\"$NEWV\",\"restored\":\"$PREV\"}" >> state/deploy_log.jsonl
    die "$n failed verification and was rolled back to $PREV"
  fi
  mkdir -p state "releases/$n"; cp "src/$n/worker.js" "releases/$n/$NEWV.js"; sha256sum "src/$n/worker.js" | cut -d' ' -f1 > "state/$n.live.sha256"; cp "$A/settings.json" "state/$n.settings.json"
  echo "{\"ts\":\"$TS\",\"worker\":\"$n\",\"result\":\"deployed\",\"version\":\"$NEWV\",\"rollback_to\":\"$PREV\",\"sha256\":\"$(cat state/$n.live.sha256)\"}" >> state/deploy_log.jsonl
  echo "$n: DEPLOYED version $NEWV (rollback: $PREV)"
done
