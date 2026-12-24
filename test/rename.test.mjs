// 2026-12-24 rename: Workers unhijack -> frontwarden, unhijack-monitor -> frontwarden-monitor.
// Covers the site's monitor link, the monitor's /admin/webhook move, the rebuilt Pages front door and the legacy proxy.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { loadWorker, memKV, ctx, fakeNet, ROOT, SRC_DIR } from "./load.mjs";

const ENV = (KV) => ({ KV, TG_TOKEN: "test-token", WEBHOOK_SECRET: "test-secret", ADMIN_CHAT_ID: "1" });
const MON = "https://frontwarden-monitor.pedieth.workers.dev";
const jres = (o) => new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });

test("site: the bot-online check calls the renamed monitor, never the old Worker name", () => {
  const s = readFileSync(join(SRC_DIR, "frontwarden", "worker.js"), "utf8");
  assert.ok(s.includes(MON + "/health"), "health link must use frontwarden-monitor");
  assert.ok(!s.includes("unhijack-monitor.pedieth.workers.dev"), "no links to the old monitor name");
});

test("monitor /admin/webhook: POST points the bot at this Worker's /tg2 with the derived secret; GET only reads", async () => {
  const W = await loadWorker("frontwarden-monitor"); const env = ENV(memKV()); const calls = [];
  globalThis.fetch = fakeNet({ telegram: async (url, init) => {
    const m = url.split("/").pop(); calls.push({ m, url, body: init && init.body ? JSON.parse(init.body) : null });
    if (m === "getWebhookInfo") return jres({ ok: true, result: { url: calls.some(c => c.m === "setWebhook") ? MON + "/tg2" : "https://unhijack-monitor.pedieth.workers.dev/tg2", pending_update_count: 0, allowed_updates: ["message"] } });
    return jres({ ok: true, result: true });
  } });
  const g = await (await W.default.fetch(new Request(MON + "/admin/webhook?k=test-secret"), env, ctx())).json();
  assert.equal(g.current.url, "https://unhijack-monitor.pedieth.workers.dev/tg2"); assert.ok(!calls.some(c => c.m === "setWebhook"), "GET must not change the webhook");
  const r = await W.default.fetch(new Request(MON + "/admin/webhook?k=test-secret", { method: "POST" }), env, ctx());
  const j = await r.json(); const set = calls.find(c => c.m === "setWebhook");
  assert.equal(j.set, true); assert.equal(j.after.url, MON + "/tg2");
  assert.equal(set.body.url, MON + "/tg2"); assert.equal(set.body.secret_token, await W.__t.tgSecret2(env));
  assert.deepEqual(set.body.allowed_updates, ["message"], "keeps the bot's allowed_updates"); assert.equal(set.body.drop_pending_updates, false);
  assert.ok(!JSON.stringify(j).includes("test-token"), "never echoes the bot token");
});

test("monitor /admin/webhook: wrong or missing key changes nothing", async () => {
  const W = await loadWorker("frontwarden-monitor"); const env = ENV(memKV()); let n = 0;
  globalThis.fetch = fakeNet({ telegram: async () => { n++; return jres({ ok: true, result: {} }); } });
  for (const q of ["", "?k=", "?k=wrong", "?k=test-secretX"]) {
    const r = await W.default.fetch(new Request(MON + "/admin/webhook" + q, { method: "POST" }), env, ctx());
    assert.notEqual(r.status, 200, q); 
  }
  assert.equal(n, 0, "no Telegram calls without the key");
});

test("pages front door: proxies to SCANNER, adds security headers, CSP only on HTML and allowing the renamed monitor", async () => {
  const P = await import(pathToFileURL(join(ROOT, "pages", "_worker.js")).href);
  const seen = [];
  const env = { SCANNER: { fetch: async (req) => { seen.push(req.url); const u = new URL(req.url);
    if (u.pathname === "/") return new Response("<title>Frontwarden</title>", { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" } });
    if (u.pathname === "/nope") return new Response("nf", { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
    return new Response("{}", { headers: { "content-type": "application/json", "access-control-allow-origin": "*" } }); } } };
  const home = await P.default.fetch(new Request("https://frontwarden.pages.dev/"), env);
  assert.equal(home.status, 200); assert.equal(await home.text(), "<title>Frontwarden</title>");
  const csp = home.headers.get("content-security-policy");
  assert.match(csp, /connect-src 'self' https:\/\/frontwarden-monitor\.pedieth\.workers\.dev;/); assert.ok(!csp.includes("unhijack"));
  assert.match(csp, /frame-ancestors 'self' https:\/\/web\.telegram\.org/); assert.match(csp, /object-src 'none'/);
  for (const k of ["strict-transport-security", "cross-origin-opener-policy", "permissions-policy", "referrer-policy", "x-content-type-options"]) assert.ok(home.headers.get(k), k);
  assert.equal(home.headers.get("cache-control"), "public, max-age=60", "keeps the scanner's own headers");
  const api = await P.default.fetch(new Request("https://frontwarden.pages.dev/api/status/uniswap.org"), env);
  assert.equal(api.headers.get("content-security-policy"), null); assert.equal(api.headers.get("access-control-allow-origin"), "*"); assert.ok(api.headers.get("strict-transport-security"));
  assert.equal((await P.default.fetch(new Request("https://frontwarden.pages.dev/nope"), env)).status, 404);
  assert.deepEqual(seen, ["https://frontwarden.pages.dev/", "https://frontwarden.pages.dev/api/status/uniswap.org", "https://frontwarden.pages.dev/nope"]);
});

test("legacy proxy: forwards every request unchanged to the renamed Worker and returns its answer", async () => {
  const L = await import(pathToFileURL(join(ROOT, "legacy", "proxy.js")).href);
  let got;
  const env = { TARGET: { fetch: async (req) => { got = { url: req.url, method: req.method, ua: req.headers.get("user-agent"), body: await req.text() }; return new Response("<svg/>", { status: 200, headers: { "content-type": "image/svg+xml" } }); } } };
  const r = await L.default.fetch(new Request("https://unhijack.pedieth.workers.dev/badge/uniswap.org.svg", { headers: { "user-agent": "x" } }), env);
  assert.equal(await r.text(), "<svg/>"); assert.equal(r.headers.get("content-type"), "image/svg+xml");
  assert.deepEqual(got, { url: "https://unhijack.pedieth.workers.dev/badge/uniswap.org.svg", method: "GET", ua: "x", body: "" });
  await L.default.fetch(new Request("https://unhijack-monitor.pedieth.workers.dev/tg", { method: "POST", body: "{}" }), env);
  assert.deepEqual([got.method, got.body], ["POST", "{}"]);
  const src = readFileSync(join(ROOT, "legacy", "proxy.js"), "utf8");
  assert.ok(!/env\.(KV|TG_TOKEN|WEBHOOK_SECRET|CERTSPOTTER_KEY)/.test(src), "legacy proxy holds no data or secrets");
});

test("repo: deploy tooling and CI use the new Worker names", () => {
  for (const f of ["deploy.sh", "smoke.sh", ".github/workflows/ci.yml", "secret_bindings.json"]) {
    const s = readFileSync(join(ROOT, f), "utf8");
    assert.ok(s.includes("frontwarden-monitor"), f + " must name frontwarden-monitor");
  }
  assert.ok(existsSync(join(ROOT, "src", "frontwarden", "worker.js")) && existsSync(join(ROOT, "src", "frontwarden-monitor", "worker.js")));
});
