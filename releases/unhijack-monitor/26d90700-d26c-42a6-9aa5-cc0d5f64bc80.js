// Thin proxy deployed under the Workers' OLD names after the 2026-12-24 rename:
//   unhijack          -> frontwarden          (old badge / status-API URLs: unhijack.pedieth.workers.dev/badge/..., /api/status/...)
//   unhijack-monitor  -> frontwarden-monitor  (old /health link, old bot @unhijack_alerts_bot webhook /tg)
// Every request is forwarded unchanged to the renamed Worker through the TARGET service binding, so the
// renamed Worker answers exactly as before (workers.dev page requests still redirect to frontwarden.pages.dev).
// No KV, no secrets, no cron here. Deployed with legacy/deploy_legacy.sh.
export default {
  async fetch(request, env) {
    return env.TARGET.fetch(request);
  },
};
