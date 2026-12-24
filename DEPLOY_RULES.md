# Frontwarden deploy rules

How it's wired (Workers renamed from `unhijack` / `unhijack-monitor` on 2026-12-24):
- **frontwarden.pages.dev** is a Pages project (direct upload, not git-connected). Its source is `pages/_worker.js`: it only adds security headers (CSP/HSTS/COOP…) and proxies every request to the Worker **`frontwarden`** through the service binding `SCANNER`. The homepage, /guide, /api/*, /v/, /badge/, /report/, /incident/ and the images all come from `frontwarden`. Deploy Pages only with `./deploy_pages.sh` (checks the binding, smoke-tests, rolls back). The pre-rename deployment `af58c405` (original Functions bundle, SCANNER -> unhijack) is kept as a last-resort rollback target.
- The Worker **`frontwarden-monitor`** handles the Telegram bot @frontwarden_bot (`/tg2`), `/health`, the `/admin/*` routes (incl. `/admin/webhook`, which re-points the bot's webhook at this Worker) and the **`*/5 * * * *` cron**.
- The old names **`unhijack`** and **`unhijack-monitor`** stay up as thin proxies (`legacy/proxy.js`, service binding `TARGET`) so old badge / status-API / /health URLs keep working. No KV, secrets or cron on them. Deploy with `legacy/deploy_legacy.sh`.
- Both Workers share one KV namespace (id in `$KV_NAMESPACE_ID`, binding `KV`). The watch list is the key `doms`.

## Rules
1. **Deploy only with `./deploy.sh <worker|all>`.** Never use the dashboard quick editor or a bare `wrangler deploy`. If you have to, save the result as `releases/<worker>/<version_id>.js` and `baseline/<worker>/worker.js` right after.
2. **Live first.** deploy.sh identifies the live code by its **active version id**. It aborts if that version isn't in `releases/`, if its content differs, or if bindings/settings changed since the last deploy. The reason: Cloudflare's content API returns the *latest uploaded* version, and after a rollback that is not the one serving.
3. **Tests are a hard gate.** `node --test test/*.test.mjs` must report `fail 0`. The tests load the exact `src/<worker>/worker.js` that gets uploaded.
4. **Every bug fix ships with a regression test** in `test/`. Check that it fails on the old code: `FW_SRC_DIR=$PWD/baseline node --test test/*.test.mjs`.
5. **Change code through `patches/apply_fixes.py`, or edit `src/` and re-baseline.** The patcher fails if any anchor doesn't match exactly, which catches drift.
6. **Bindings, secrets, crons and the compat date stay identical.** Uploads use `keep_bindings`. After each upload, deploy.sh compares binding names/types, a hash of the plain-text values, the cron list and the deployed code. If any differs, it rolls back.
7. **Smoke + latency after every upload (`smoke.sh`), with auto-rollback.** It checks the homepage (200 + title), `/api/status/uniswap.org` (valid status, cached latency), that a nonexistent domain is **not** "secure" (API and badge), a real 404, /guide, /hero.webp, a bad domain → 400, /v/, that the Pages security headers are still there, and the monitor's `/health`. Latency fails if the median is above max(1.5× pre-deploy, pre + 0.4 s) or above 2.5 s.
8. **When you change what a status means, bump the edge-cache namespace** (`cache.unhijack/tbN`, `vN`). Otherwise results the old code computed keep being served for up to 5 minutes. This caught the first deploy attempt.
8b. **Secrets stay `secret_text`.** `secret_bindings.json` lists the bindings that must never be `plain_text` (`WEBHOOK_SECRET`, `TG_TOKEN`, `CERTSPOTTER_KEY` on `frontwarden-monitor`; `CERTSPOTTER_KEY` on `frontwarden`). deploy.sh refuses to deploy if live settings break this, and smoke.sh checks it again after upload (`FW_REQUIRE_BINDING_CHECK=1`; a failure rolls back). Only names and types are read, never values. deploy.sh never changes bindings: fix a wrong type in Cloudflare first.
9. **Never send Telegram messages from tests or smoke.** Tests stub `fetch`, and smoke never calls `/admin/test-alert`.
10. **Never delete KV data** while deploying. Dedup keys (`alerted:*`) and caches always carry `expirationTtl`.
11. **Rollback by hand:** `POST /accounts/$CF_ACCOUNT_ID/workers/scripts/<name>/deployments` with `{"strategy":"percentage","versions":[{"version_id":"<id>","percentage":100}]}`. The ids are in `state/deploy_log.jsonl`.

## Status semantics (F1, keep these)
`ok/secure` only when every check is `ok:true`. `warn/changed` means it differs from the baseline. `bad/at risk` means drainer code or a blocklist hit. `unv/unverified` means some check couldn't run. `down/unreachable` means NXDOMAIN with no homepage. `unk` means an internal error.
`registrar_breach` (status JSON) is advisory and never changes `status`: `{checked, registrar, iana_id, flagged, breach}`; `checked:false` with a `reason` when RDAP was unavailable.
Baselines (`tb:base:*`) are written only for domains in `doms`, only from a complete, clean snapshot, and are never replaced by a lookup.

## CI (GitHub Actions)
- `ci.yml` runs on every push and PR. It syntax-checks both Workers, deploy.sh and smoke.sh, runs `node --test test/*.test.mjs`, checks that `patches/apply_fixes.py baseline` still reproduces `src/` byte for byte, and runs a gitleaks secret scan over the full history.
- `codeql.yml` runs CodeQL (JS) on push, on PR and weekly. `live-smoke.yml` runs `./smoke.sh post` every 6 hours with no secrets, so the binding check is skipped there. `dependabot.yml` keeps the pinned actions current.
- Branch protection that requires `test` and `gitleaks` to pass needs a repo admin to turn on (Settings → Rules → Rulesets). The automation token gets a 403.
