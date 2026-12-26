// Owner chats (ADMIN_CHAT_ID + OWNER_CHAT_IDS) may watch up to 50 domains; other chats keep the 3-domain cap.
// Tag-manager loaders whose body changes per request must not fire "script content changed".
// The cron stays at one domain per run, so a long watch list never raises per-run subrequests.
import test from "node:test";
import assert from "node:assert/strict";
import { loadWorker, memKV, ctx, fakeNet } from "./load.mjs";

const ENV = (KV, extra = {}) => ({ KV, TG_TOKEN: "test-token", WEBHOOK_SECRET: "test-secret", ADMIN_CHAT_ID: "1", ...extra });
const doms = (n, p = "d") => Array.from({ length: n }, (_, i) => `${p}${i}.example`);
function net(names) {
  const ns = {}, pages = {};
  for (const d of names) { ns[d] = ["ada.ns.cloudflare.com."]; pages[`https://${d}/`] = "<html>ok</html>"; }
  return fakeNet({ ns, pages });
}
async function say(W, env, chat, text) {
  const r = await W.default.fetch(new Request("https://frontwarden-monitor.pedieth.workers.dev/tg2", {
    method: "POST", headers: { "x-telegram-bot-api-secret-token": await W.__t.tgSecret2(env) },
    body: JSON.stringify({ message: { text, chat: { id: chat } } }) }), env, ctx());
  return (await r.json()).text;
}
const seed = (chat, list) => memKV({ doms: [...list].sort(), ["chat:" + chat]: { domains: list }, ...Object.fromEntries(list.map(d => ["dom:" + d, { chats: [chat], snap: { d, ok: {}, at: 1 } }])) });

test("owner limit: a regular chat still stops at 3 domains", async () => {
  const W = await loadWorker("frontwarden-monitor"); const have = doms(3); globalThis.fetch = net([...have, "new.example"]);
  const env = ENV(seed(42, have));
  assert.match(await say(W, env, 42, "/watch new.example"), /already watches 3 domains/);
});

test("owner limit: ADMIN_CHAT_ID can watch past 3", async () => {
  const W = await loadWorker("frontwarden-monitor"); const have = doms(3); globalThis.fetch = net([...have, "new.example"]);
  const KV = seed(1, have); const env = ENV(KV);
  assert.match(await say(W, env, 1, "/watch new.example"), /Watching <b>new\.example<\/b>/);
  assert.deepEqual(JSON.parse(KV.m.get("chat:1")).domains.length, 4);
  assert.ok(JSON.parse(KV.m.get("doms")).includes("new.example"));
});

test("owner limit: OWNER_CHAT_IDS (comma-separated, spaces ok) grants up to 50, then refuses", async () => {
  const W = await loadWorker("frontwarden-monitor"); const extra = { OWNER_CHAT_IDS: " 7, -1009 " };
  let have = doms(10); globalThis.fetch = net([...have, "new.example"]);
  assert.match(await say(W, ENV(seed(-1009, have), extra), -1009, "/watch new.example"), /Watching/);
  have = doms(50); globalThis.fetch = net([...have, "new.example"]);
  assert.match(await say(W, ENV(seed(7, have), extra), 7, "/watch new.example"), /already watches 50 domains/);
  have = doms(3); globalThis.fetch = net([...have, "new.example"]);
  assert.match(await say(W, ENV(seed(8, have), extra), 8, "/watch new.example"), /already watches 3 domains/, "chats not listed keep 3");
});

test("noise: per-request tag-manager loaders never fire tpHash; real vendor script changes still do", async () => {
  const W = await loadWorker("frontwarden-monitor");
  const gtm = "https://www.googletagmanager.com/gtag/js?id=G-F9J18S6WJV", vendor = "https://cdn.vendor.example/kit.js";
  const p = { ok: { web: true }, tpHosts: ["cdn.vendor.example", "www.googletagmanager.com"], tp: { [gtm]: "a", [vendor]: "x" }, drainer: [] };
  assert.deepEqual(W.__t.diff(p, { ...p, tp: { [gtm]: "b", [vendor]: "x" } }), []);
  const a = W.__t.diff(p, { ...p, tp: { [gtm]: "b", [vendor]: "y" } });
  assert.equal(a.length, 1); assert.equal(a[0].type, "tpHash"); assert.equal(a[0].detail, vendor);
});

test("cron: 23 watched domains -> one snapshot per run, bounded subrequests, full rotation", async () => {
  const W = await loadWorker("frontwarden-monitor"); const list = doms(23).sort(); const seen = new Set();
  const KV = memKV({ doms: list, ...Object.fromEntries(list.map(d => ["dom:" + d, { chats: [1], snap: { d, ok: {}, at: 1 } }])) });
  for (let i = 0; i < list.length; i++) {
    const log = []; const ns = Object.fromEntries(list.map(d => [d, ["ada.ns.cloudflare.com."]]));
    globalThis.fetch = fakeNet({ ns, pages: Object.fromEntries(list.map(d => [`https://${d}/`, "<html>ok</html>"])), log });
    const r = await W.__t.cron(ENV(KV), Date.UTC(2026, 11, 26, 0, 0) + i * 5 * 60 * 1000);
    seen.add(r.d);
    assert.ok(log.length < 50, `run ${i} made ${log.length} subrequests (free plan cap is 50)`);
  }
  assert.equal(seen.size, 23, "every domain is checked once per rotation");
});
