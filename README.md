# Frontwarden

![Frontwarden](preview.png)

Frontwarden scans and watches crypto frontends for hijack signals and alerts you on Telegram within minutes.

The source code is not published in this repo yet. It holds the project overview for now.

Live: https://frontwarden.pages.dev · Bot: https://t.me/frontwarden_bot

## What it does

- Free scan: nameservers, DNSSEC, registrar lock, TLS issuer, security headers, third-party scripts, drainer signatures
- 24/7 monitoring every 5 minutes with Telegram, Discord and Slack alerts
- Lookalike domain detection via Certificate Transparency
- Live trust badge for your site, verify page and JSON status API
- Incident kit: registrar abuse contacts and ready-to-send takedown templates
- Printable security report, sent monthly

## Built with

Cloudflare Workers, Pages, KV, cron triggers, Telegram Bot API, RDAP, Certificate Transparency

## License

MIT, see `LICENSE`.

## Contact

Telegram: @pedi_eth
