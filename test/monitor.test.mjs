// Regression tests for the monitor worker "frontwarden-monitor" (cron + Telegram bot). No real Telegram calls:
// fetch is replaced by a fake network for every test.
import test from "node:test";
import assert from "node:assert/strict";
import { loadWorker, memKV, ctx, fakeNet } from "./load.mjs";

const ENV = (KV) => ({ KV, TG_TOKEN: "test-token", WEBHOOK_SECRET: "test-secret", ADMIN_CHAT_ID: "1" });
const tgLog = () => { const sent = []; return { sent, telegram: async (url, init) => { sent.push({ url, body: JSON.parse(init.body) }); return new Response(JSON.stringify({ ok: true, result: {} }), { headers: { "content-type": "application/json" } }); } }; };

test("alerts: flap-prone alert (resolver disagreement) is sent once per 24 h", async () => {
  const W = await loadWorker("frontwarden-monitor"); const t = tgLog(); globalThis.fetch = fakeNet({ telegram: t.telegram });
  const KV = memKV(); const rec = { chats: [111] }; const a = { type: "nsDisagree", head: "Resolvers disagree on nameservers", detail: "Google: x | Cloudflare: y" };
  await W.__t.alertChats(ENV(KV), "good.example", rec, [a]);
  await W.__t.alertChats(ENV(KV), "good.example", rec, [a]);
  assert.equal(t.sent.length, 1);
  const put = KV.puts.find(p => p.k.startsWith("alerted:good.example:nsDisagree:"));
  assert.ok(put && put.opts && put.opts.expirationTtl === 86400, "dedup keys must expire");
});

test("alerts: critical alerts (nameserver change) are never suppressed (re-hijack after restore must alert)", async () => {
  const W = await loadWorker("frontwarden-monitor"); const t = tgLog(); globalThis.fetch = fakeNet({ telegram: t.telegram });
  const KV = memKV(); const rec = { chats: [111] }; const a = { type: "ns", head: "Nameservers changed", detail: "a → b" };
  await W.__t.alertChats(ENV(KV), "good.example", rec, [a]);
  await W.__t.alertChats(ENV(KV), "good.example", rec, [a]);
  assert.equal(t.sent.length, 2); assert.equal(KV.puts.length, 0);
});

test("alerts: diff never alerts on a source that failed (unverified is not a change)", async () => {
  const W = await loadWorker("frontwarden-monitor");
  const prev = { ok: { ns: true, web: true }, ns: ["a.ns"], tpHosts: [], tp: {}, drainer: [] };
  const now = { ok: {}, ns: undefined };
  assert.deepEqual(W.__t.diff(prev, now), []);
  assert.equal(W.__t.diff(prev, { ok: { ns: true }, ns: ["evil.ns"] })[0].type, "ns");
});

test("telegram: one bounded retry on 429 retry_after", async () => {
  const W = await loadWorker("frontwarden-monitor"); let n = 0;
  globalThis.fetch = fakeNet({ telegram: async () => (++n === 1 ? new Response(JSON.stringify({ ok: false, error_code: 429, parameters: { retry_after: 0 } }), { status: 429 }) : new Response(JSON.stringify({ ok: true }))) });
  const r = await W.__t.tg(ENV(memKV()), "sendMessage", { chat_id: 1, text: "x" });
  assert.equal(r.ok, true); assert.equal(n, 2);
});

test("webhook: /tg2 rejects missing or wrong secret, accepts the derived secret", async () => {
  const W = await loadWorker("frontwarden-monitor"); globalThis.fetch = fakeNet({}); const env = ENV(memKV());
  const body = JSON.stringify({ message: { text: "/help", chat: { id: 5 } } });
  const call = (h) => W.default.fetch(new Request("https://frontwarden-monitor.pedieth.workers.dev/tg2", { method: "POST", headers: h, body }), env, ctx());
  assert.equal((await call({})).status, 403);
  assert.equal((await call({ "x-telegram-bot-api-secret-token": "wrong" })).status, 403);
  assert.equal((await call({ "x-telegram-bot-api-secret-token": env.WEBHOOK_SECRET })).status, 403, "raw WEBHOOK_SECRET must not work on /tg2");
  const ok = await call({ "x-telegram-bot-api-secret-token": await W.__t.tgSecret2(env) });
  assert.equal(ok.status, 200); assert.equal((await ok.json()).method, "sendMessage");
});

test("health: reports domain count and is cacheable; cron idles cleanly with an empty watch list", async () => {
  const W = await loadWorker("frontwarden-monitor"); globalThis.fetch = fakeNet({}); const env = ENV(memKV({ doms: [] }));
  const r = await W.default.fetch(new Request("https://frontwarden-monitor.pedieth.workers.dev/health"), env, ctx());
  const j = await r.json(); assert.equal(j.domains, 0); assert.match(r.headers.get("cache-control"), /max-age=30/);
  assert.deepEqual(await W.__t.cron(env, Date.UTC(2026, 11, 13, 7, 5)), { idle: true });
  assert.equal(typeof W.default.scheduled, "function");
});

test("cron: watched domain is snapshotted from the rotation and a real NS change alerts its chat", async () => {
  const W = await loadWorker("frontwarden-monitor"); const t = tgLog();
  globalThis.fetch = fakeNet({ telegram: t.telegram, ns: { "good.example": ["evil.ns.example."] }, pages: { "https://good.example/": "<html>ok</html>" } });
  const KV = memKV({ doms: ["good.example"], "dom:good.example": { chats: [111], snap: { d: "good.example", ok: { ns: true }, ns: ["ada.ns.cloudflare.com"], at: 1 } } });
  const r = await W.__t.cron(ENV(KV), Date.UTC(2026, 11, 13, 7, 5));
  assert.equal(r.d, "good.example"); assert.ok(r.alerts.includes("ns"), JSON.stringify(r));
  assert.ok(t.sent.some(s => /Nameservers changed/.test(s.body.text)));
});

test("F2 (shared lib): monitor ignores commented-out scripts too", async () => {
  const W = await loadWorker("frontwarden-monitor");
  const urls = W.__t.scriptSrcs('<!--[if IE]><script src="https://old.example/x.js"></script><![endif]--><script src="/a.js"></script>', "https://s.example/").map(s => s.url);
  assert.deepEqual(urls, ["https://s.example/a.js"]);
});

test("F1 (shared lib): monitor treats a Cloudflare 530/1016 homepage as unreachable (keeps previous web snapshot)", async () => {
  const W = await loadWorker("frontwarden-monitor"); const t = tgLog(); const cf = { status: 530, body: "error code: 1016" };
  globalThis.fetch = fakeNet({ telegram: t.telegram, ns: { "good.example": ["ada.ns.cloudflare.com."] }, pages: { "https://good.example/": cf, "https://www.good.example/": cf } });
  const prev = { d: "good.example", ok: { ns: true, web: true }, ns: ["ada.ns.cloudflare.com"], tpHosts: ["cdn.vendor.example"], tp: {}, drainer: [], at: 1 };
  const KV = memKV({ doms: ["good.example"], "dom:good.example": { chats: [111], snap: prev } });
  const r = await W.__t.cron(ENV(KV), Date.UTC(2026, 11, 13, 7, 5));
  assert.deepEqual(r.alerts, []); assert.equal(t.sent.length, 0);
  const saved = JSON.parse(KV.m.get("dom:good.example")).snap;
  assert.deepEqual(saved.tpHosts, ["cdn.vendor.example"]);
});
