# Frontwarden deploy rules

How it's wired (checked against the Cloudflare API on 2026-12-13):
- **frontwarden.pages.dev** is a Pages project (direct upload, not git-connected, deployment `af58c405`). Its Functions only add security headers (CSP/HSTS/COOP…) and proxy every request to the Worker **`unhijack`** through the service binding `SCANNER`. The homepage, /guide, /api/*, /v/, /badge/, /report/, /incident/ and the images all come from `unhijack`. You can't download the Pages Functions bundle through the API, so **don't redeploy Pages** unless you have its source.
- The Worker **`unhijack-monitor`** handles the Telegram bot (`/tg2`), `/health`, the `/admin/*` routes and the **`*/5 * * * *` cron**.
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
9. **Never send Telegram messages from tests or smoke.** Tests stub `fetch`, and smoke never calls `/admin/test-alert`.
10. **Never delete KV data** while deploying. Dedup keys (`alerted:*`) and caches always carry `expirationTtl`.
11. **Rollback by hand:** `POST /accounts/$CF_ACCOUNT_ID/workers/scripts/<name>/deployments` with `{"strategy":"percentage","versions":[{"version_id":"<id>","percentage":100}]}`. The ids are in `state/deploy_log.jsonl`.

## Status semantics (F1, keep these)
`ok/secure` only when every check is `ok:true`. `warn/changed` means it differs from the baseline. `bad/at risk` means drainer code or a blocklist hit. `unv/unverified` means some check couldn't run. `down/unreachable` means NXDOMAIN with no homepage. `unk` means an internal error.
Baselines (`tb:base:*`) are written only for domains in `doms`, only from a complete, clean snapshot, and are never replaced by a lookup.
