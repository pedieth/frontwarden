# Frontwarden

[![ci](https://github.com/pedieth/frontwarden/actions/workflows/ci.yml/badge.svg)](https://github.com/pedieth/frontwarden/actions/workflows/ci.yml) [![codeql](https://github.com/pedieth/frontwarden/actions/workflows/codeql.yml/badge.svg)](https://github.com/pedieth/frontwarden/actions/workflows/codeql.yml) [![live-smoke](https://github.com/pedieth/frontwarden/actions/workflows/live-smoke.yml/badge.svg)](https://github.com/pedieth/frontwarden/actions/workflows/live-smoke.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Frontwarden](preview.png)

Frontwarden scans and watches crypto frontends for hijack signals and alerts you on Telegram within minutes.

Live: https://frontwarden.pages.dev · Bot: https://t.me/frontwarden_bot

## What it does

- Free scan: nameservers, DNSSEC, registrar lock, TLS issuer, security headers, third-party scripts, drainer signatures
- 24/7 monitoring every 5 minutes with Telegram, Discord and Slack alerts
- Lookalike domain detection via Certificate Transparency
- Breached-registrar flag: warns (scan, status API `registrar_breach`, one-time monitor alert) when a domain sits at a registrar with a recently disclosed breach. List and sources: [`patches/registrar_breaches.js`](patches/registrar_breaches.js)
- Live trust badge for your site, verify page and JSON status API
- Incident kit: registrar abuse contacts and ready-to-send takedown templates
- Printable security report, sent monthly

## Built with

Cloudflare Workers, Pages, KV, cron triggers, Telegram Bot API, RDAP, Certificate Transparency

## Repo layout

- `src/frontwarden/worker.js`: the site and scanner Worker (behind frontwarden.pages.dev)
- `src/frontwarden-monitor/worker.js`: the cron and Telegram bot Worker
- `test/`: regression tests (node:test, zero dependencies)
- `deploy.sh`, `smoke.sh`: deploy and live checks, see [DEPLOY_RULES.md](DEPLOY_RULES.md) and [WORKERS.md](WORKERS.md)

No account ids or secrets are committed; Worker secrets live only in Cloudflare.

## Run the tests

```sh
npm test
```

Requires Node 22. CI runs the same tests plus a gitleaks secret scan on every push and pull request.

## License

MIT, see `LICENSE`.

## Contact

Telegram: @pedi_eth
