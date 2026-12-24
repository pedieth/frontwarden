#!/usr/bin/env bash
# Point the OLD Worker names at the renamed Workers: uploads legacy/proxy.js to
#   unhijack          (TARGET -> frontwarden)
#   unhijack-monitor  (TARGET -> frontwarden-monitor; its cron is removed, the cron runs on frontwarden-monitor)
# The proxy version has no KV/secret bindings. The previous full versions stay in Cloudflare, so a rollback
# (DEPLOY_RULES.md rule 11) brings the old code back with its bindings; re-add the cron by hand if you do that.
# Env: CF_ACCOUNT_ID (required), CF_API_TOKEN (optional if a proxy injects auth).
set -euo pipefail
cd "$(dirname "$0")/.."
ACCOUNT="${CF_ACCOUNT_ID:?set CF_ACCOUNT_ID}"
API="https://api.cloudflare.com/client/v4/accounts/$ACCOUNT/workers/scripts"
AUTH=(); [[ -n "${CF_API_TOKEN:-}" ]] && AUTH=(-H "Authorization: Bearer $CF_API_TOKEN")
TS=$(date -u +%Y%m%dT%H%M%SZ); mkdir -p "live/$TS" state
cf() { curl -sS --fail-with-body "${AUTH[@]}" "$@"; }
die() { echo "ABORT: $*" >&2; exit 1; }
node --check legacy/proxy.js || die "syntax error in legacy/proxy.js"
# the renamed Workers must be live (and the new monitor must own the cron) before the old ones become proxies
[[ "$(cf "$API/frontwarden-monitor/schedules" | jq -r '[.result.schedules[].cron] | join(",")')" == "*/5 * * * *" ]] || die "frontwarden-monitor has no */5 cron yet"
for t in frontwarden frontwarden-monitor; do cf "$API/$t/settings" >/dev/null || die "$t does not exist"; done

for pair in unhijack:frontwarden unhijack-monitor:frontwarden-monitor; do
  old=${pair%%:*}; new=${pair#*:}
  PREV=$(cf "$API/$old/deployments" | jq -r '.result.deployments[0].versions | if length==1 then .[0].version_id else error("split deployment") end')
  echo "$old: rollback target = $PREV"
  META=$(jq -nc --arg s "$new" '{main_module:"proxy.js", compatibility_date:"2026-11-01", bindings:[{type:"service", name:"TARGET", service:$s}]}')
  cf -X PUT "$API/$old" -F "metadata=$META;type=application/json" -F "proxy.js=@legacy/proxy.js;type=application/javascript+module" | jq -c '{success, errors}'
  NEWV=$(cf "$API/$old/deployments" | jq -r '.result.deployments[0].versions[0].version_id')
  [[ "$old" == unhijack-monitor ]] && cf -X PUT "$API/$old/schedules" -H 'content-type: application/json' --data '[]' | jq -c '{success, schedules: .result.schedules}'
  mkdir -p "releases/$old"; cp legacy/proxy.js "releases/$old/$NEWV.js"
  echo "{\"ts\":\"$TS\",\"worker\":\"$old\",\"result\":\"deployed\",\"version\":\"$NEWV\",\"rollback_to\":\"$PREV\",\"note\":\"legacy proxy -> $new\",\"sha256\":\"$(sha256sum legacy/proxy.js | cut -d' ' -f1)\"}" >> state/deploy_log.jsonl
  echo "$old: proxy version $NEWV -> $new (rollback: $PREV)"
done
sleep 8
./smoke.sh post "" legacy > "live/$TS/smoke-legacy.json" || { jq -c '.failures' "live/$TS/smoke-legacy.json"; die "legacy smoke failed: roll back by hand with the ids above (rule 11)"; }
echo "legacy proxies OK"
