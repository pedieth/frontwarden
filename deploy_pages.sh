#!/usr/bin/env bash
# Deploy the Pages front door (pages/_worker.js) to the Pages project "frontwarden" (https://frontwarden.pages.dev).
# Direct upload through the Cloudflare API (no assets: every request goes to the Worker bound as SCANNER).
# Checks: tests pass, the project's SCANNER binding points at the "frontwarden" Worker, then smoke (site part)
# after upload; any failure rolls Pages back to the deployment that was live before.
# Env: CF_ACCOUNT_ID (required), CF_API_TOKEN (optional if a proxy injects auth). DRY_RUN=1 stops before upload.
set -euo pipefail
cd "$(dirname "$0")"
ACCOUNT="${CF_ACCOUNT_ID:?set CF_ACCOUNT_ID (Cloudflare account id, see WORKERS.md)}"
PROJECT="${FW_PAGES_PROJECT:-frontwarden}"
API="https://api.cloudflare.com/client/v4/accounts/$ACCOUNT/pages/projects/$PROJECT"
AUTH=(); [[ -n "${CF_API_TOKEN:-}" ]] && AUTH=(-H "Authorization: Bearer $CF_API_TOKEN")
TS=$(date -u +%Y%m%dT%H%M%SZ); mkdir -p "live/$TS" state
cf() { curl -sS --fail-with-body "${AUTH[@]}" "$@"; }
die() { echo "ABORT: $*" >&2; exit 1; }

node --check pages/_worker.js || die "syntax error in pages/_worker.js"
node --test test/*.test.mjs 2>&1 | tee "/tmp/fw-test-$TS.log" | grep -E '^# (tests|pass|fail)'
grep -q '^# fail 0' "/tmp/fw-test-$TS.log" || die "tests failed; not deploying"

cf "$API" > "live/$TS/pages-project.json.tmp"
jq '.result | {name, production: (.deployment_configs.production | {services, kv_namespaces, d1_databases, compatibility_date}), latest: .latest_deployment.id}' "live/$TS/pages-project.json.tmp" > "live/$TS/pages-project.json"; rm -f "live/$TS/pages-project.json.tmp"
SVC=$(jq -r '.production.services.SCANNER.service // empty' "live/$TS/pages-project.json")
[[ "$SVC" == frontwarden ]] || die "Pages binding SCANNER points at '${SVC:-nothing}', expected 'frontwarden'"
PREV=$(jq -r '.latest' "live/$TS/pages-project.json"); echo "pages: rollback target = $PREV"
./smoke.sh pre frontwarden > "live/$TS/smoke-pre-pages.json" || echo "warn: pre-deploy smoke had failures (recorded)"
[[ -n "${DRY_RUN:-}" ]] && { echo "DRY_RUN: stopping before upload"; exit 0; }

RES=$(cf -X POST "$API/deployments" -F 'manifest={}' -F 'branch=main' -F "commit_message=deploy_pages.sh $TS" -F "_worker.js=@pages/_worker.js;type=application/javascript") || { echo "$RES"; die "Pages upload failed (nothing changed)"; }
NEW=$(echo "$RES" | jq -r '.result.id'); echo "pages: uploaded deployment $NEW"
for i in $(seq 1 24); do st=$(cf "$API/deployments/$NEW" | jq -r '.result.latest_stage | .name + ":" + .status'); [[ "$st" == deploy:success ]] && break; [[ "$st" == *failure* ]] && break; sleep 5; done
echo "pages: stage $st"
OK=1; [[ "$st" == deploy:success ]] || OK=0
if [[ $OK == 1 ]]; then sleep 10; ./smoke.sh post "live/$TS/smoke-pre-pages.json" frontwarden > "live/$TS/smoke-post-pages.json" || OK=0; jq -c '.failures' "live/$TS/smoke-post-pages.json"; fi
if [[ $OK != 1 ]]; then
  echo "!! ROLLING BACK pages to $PREV"; cf -X POST "$API/deployments/$PREV/rollback" | jq -c '{success}'
  echo "{\"ts\":\"$TS\",\"worker\":\"pages:$PROJECT\",\"result\":\"rolled_back\",\"bad_version\":\"$NEW\",\"restored\":\"$PREV\"}" >> state/deploy_log.jsonl
  die "pages deployment $NEW failed verification and was rolled back to $PREV"
fi
mkdir -p releases/pages; cp pages/_worker.js "releases/pages/$NEW.js"
echo "{\"ts\":\"$TS\",\"worker\":\"pages:$PROJECT\",\"result\":\"deployed\",\"version\":\"$NEW\",\"rollback_to\":\"$PREV\",\"sha256\":\"$(sha256sum pages/_worker.js | cut -d' ' -f1)\"}" >> state/deploy_log.jsonl
echo "pages: DEPLOYED $NEW (rollback: $PREV)"
