// Frontwarden Pages front door (https://frontwarden.pages.dev, Pages project "frontwarden", advanced mode).
// Every request goes to the scanner Worker "frontwarden" through the SCANNER service binding (set in the Pages
// project's production config). This file only adds the security headers. Rebuilt 2026-12-24 for the Worker rename:
// it reproduces the headers the original Pages Functions bundle (deployment af58c405) set, with connect-src
// pointing at the renamed monitor. Deploy with ./deploy_pages.sh (never the dashboard).
export const MONITOR_ORIGIN = "https://frontwarden-monitor.pedieth.workers.dev";
export const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; " +
  `connect-src 'self' ${MONITOR_ORIGIN}; base-uri 'none'; form-action 'self'; object-src 'none'; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org`;
export const SECURITY_HEADERS = {
  "strict-transport-security": "max-age=63072000; includeSubDomains",
  "cross-origin-opener-policy": "same-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-content-type-options": "nosniff",
};

export default {
  async fetch(request, env) {
    const res = await env.SCANNER.fetch(request);
    const h = new Headers(res.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) h.set(k, v);
    if ((h.get("content-type") || "").toLowerCase().includes("text/html")) h.set("content-security-policy", CSP);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  },
};
