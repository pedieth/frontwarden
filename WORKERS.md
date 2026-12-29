# Frontwarden workers (deployed source)

- `src/frontwarden/worker.js` is the site + scanner worker (behind frontwarden.pages.dev). `src/frontwarden-monitor/worker.js` is the cron + Telegram bot worker. (Renamed from `unhijack` / `unhijack-monitor` on 2026-12-24; the old names now run `legacy/proxy.js`.)
- `pages/_worker.js` is the Pages front door (security headers + SCANNER binding), deployed with `deploy_pages.sh`.
- `baseline/` holds the code as pulled before the audit fixes (versions 05a670e2 / a387c15a). `releases/<worker>/<version_id>.js` holds every version deployed (`.rejected` = rolled back).
- `patches/apply_fixes.py baseline src` regenerates `src/` from `baseline/` (fixes F1–F9, monitor dedup / 429 / safeEq, and the breached-registrar flag whose data lives in `patches/registrar_breaches.js`).
- To add or retire a registrar breach: edit `patches/registrar_breaches.js` (source URL required), run `python3 patches/apply_fixes.py baseline src`, `npm test`, then `./deploy.sh all`. Flags expire 180 days after disclosure.
- `test/` has 76 regression tests (node:test, zero deps) that run against `src/`. `npm test`.
- `deploy.sh` and `smoke.sh` are described in DEPLOY_RULES.md. `state/deploy_log.jsonl` records deploy and rollback ids.
- `live/<timestamp>/` has a pull snapshot per deploy run (code, binding names/types, crons, deployment, smoke JSON). Plain-text binding values are never written to disk.
- Third-party script hashes (2026-12-26): scripts under 4 KB that are exactly `window.X = {JSON}` (e.g. next-runtime-env `__ENV.js`) are hashed with their JSON keys sorted, so origin instances that serialize the same config in a different key order no longer flap. Each snapshot keeps the last 5 hashes per third-party URL (`tpSeen`), and "script content changed" fires only on a hash outside that set. Every such alert stores evidence in KV as `ev:<domain>:<ts>` (old/new hash, sizes, first 2 KB of the new body; 30-day TTL) and shows old → new hash in the message. No extra fetches per run. See `tp_flap` in `patches/apply_fixes.py` and `test/tp-flap.test.mjs`.
- Quieter third-party alerts (2026-12-29): a script that is only `window|self|globalThis.X = <JSON object/array>` statements (under 64 KB) is hashed by its shape (names, keys, value types), so new values from a deploy (commit SHA, fees, flags) no longer fire "script content changed" (magiceden.us `__ENV.js`, 2026-12-29). URL origins, EVM/Solana addresses and code-looking strings inside it stay exact, and any code at all (a function, a call, a comment) is hashed byte for byte, so a config that turns into code still alerts. Snapshots carry `tpCanon: 2`; the first run on an older snapshot re-baselines pure-data scripts once. A script host seen in the last 7 days (`tpHostSeen`, day numbers) does not re-alert as a new host when it comes back. A sibling TLD (magiceden.us for magiceden.io) stays third-party on purpose: it can be owned by someone else or re-registered after it expires. See `quiet` in `patches/apply_fixes.py`, `patches/tp_data.js` and `test/tp-quiet.test.mjs`.

## Configuration (environment variables)

No account ids, namespace ids or secrets are committed. Set these in your shell before running the scripts:

| Variable | Used by | Required | What it is |
|---|---|---|---|
| `CF_ACCOUNT_ID` | deploy.sh, deploy_pages.sh, legacy/deploy_legacy.sh | yes | Cloudflare account id that owns the two Workers. |
| `CF_API_TOKEN` | deploy.sh | yes, unless a proxy injects auth | Cloudflare API token with Workers Scripts edit + read. |
| `KV_NAMESPACE_ID` | docs / manual KV work | no (deploy.sh keeps existing bindings) | Id of the KV namespace bound as `KV` in both Workers. `baseline/*/settings.redacted.json` shows it as `<KV_NAMESPACE_ID>`. |
| `FW_SITE_URL` | smoke.sh | no (default `https://frontwarden.pages.dev`) | Public site to smoke-test. |
| `FW_MONITOR_URL` | smoke.sh | no (default `https://frontwarden-monitor.pedieth.workers.dev`) | Monitor Worker to smoke-test. |
| `FW_SCANNER_URL` | smoke.sh | no (default `https://frontwarden.pedieth.workers.dev`) | Scanner Worker's workers.dev URL. |

Worker secrets and plain-text bindings live only in Cloudflare and are never stored in this repo: `TG_TOKEN` (secret, Telegram bot token), `CERTSPOTTER_KEY` (secret), `WEBHOOK_SECRET` (gates `/tg2` via a derived token and the `/admin/*` routes via `?k=`), `ADMIN_CHAT_ID` (Telegram chat for fix requests and test alerts; also an owner chat), and optionally `OWNER_CHAT_IDS` (plain text, comma-separated Telegram chat ids). Owner chats may watch up to 50 domains; every other chat keeps 3. Each 5-minute cron run does one full snapshot (rotation) plus a one-query DoH NS probe for ceil(n/3) watched domains (max 17), so every domain gets an NS check at least every 15 minutes for up to 51 domains; a probe mismatch moves that domain to the run's full snapshot, and only full snapshots raise alerts. Full snapshots still rotate one per run (about 5 min × number of watched domains). Each run stays under the free plan's 50 subrequests; the lookalike batch is skipped when the run's counted subrequests leave less than 14. See `patches/cadence.js`. Set them with `wrangler secret put <NAME>` or the dashboard; deploy.sh uploads with `keep_bindings` so it never changes them.
