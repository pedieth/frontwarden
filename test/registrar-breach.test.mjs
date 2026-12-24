// Registrar breach flag (2026-12-24): data list, scan check, status API field, verify page, monitor alert.
// Time is pinned so the tests don't start failing once a breach's flag window closes.
import test from "node:test";
import assert from "node:assert/strict";
import { loadWorker, memKV, installCaches, ctx, fakeNet } from "./load.mjs";

const NOW = Date.parse("2026-12-24T08:00:00Z");
const realNow = Date.now;
function pin(t = NOW) { Date.now = () => t; }
function unpin() { Date.now = realNow; }

const json = (o) => () => new Response(JSON.stringify(o), { headers: { "content-type": "application/rdap+json" } });
const BOOT = json({ services: [[["com", "example"], ["https://rdap.test/"]]] });
const rdap = (fn, iana) => json({
  objectClassName: "domain", status: ["client transfer prohibited", "client update prohibited"],
  events: [{ eventAction: "expiration", eventDate: "2030-01-01T00:00:00Z" }],
  entities: [{ roles: ["registrar"], vcardArray: ["vcard", [["version", {}, "text", "4.0"], ["fn", {}, "text", fn]]], publicIds: [{ type: "IANA Registrar ID", identifier: iana }] }],
});
const site = (host, registrar, iana, extra = {}) => ({
  ns: { [host]: ["ada.ns.cloudflare.com.", "bob.ns.cloudflare.com."] },
  pages: {
    "https://data.iana.org/rdap/dns.json": BOOT,
    [`https://rdap.test/domain/${host}`]: rdap(registrar, iana),
    [`https://${host}/`]: '<html><head><script src="/app.js"></script></head><body>hi</body></html>',
    [`https://${host}/app.js`]: "console.log(1)",
  },
  ...extra,
});
async function call(W, path, env, net) {
  globalThis.fetch = net; installCaches();
  const c = ctx(); const r = await W.default.fetch(new Request("https://frontwarden.pages.dev" + path), env, c); await c.done(); return r;
}

test("breach list: every entry is sourced, dated and says what leaked", async () => {
  const W = await loadWorker("frontwarden");
  const L = W.__t.REGISTRAR_BREACHES;
  assert.deepEqual(L.map(b => b.name).sort(), ["Above.com", "Dominios.pt", "InterNetX", "Megazone (HOSTING.KR)", "easyDNS"]);
  for (const b of L) {
    assert.match(b.source, /^https:\/\//, b.id); assert.match(b.disclosed, /^2026-\d\d-\d\d$/, b.id);
    assert.ok(b.leaked.length > 20 && b.summary.length > 20, b.id);
  }
});

test("breach match: by IANA id or registrar name; no false matches; window closes", async () => {
  const W = await loadWorker("frontwarden"); const rb = W.__t.registrarBreach;
  assert.equal(rb("Above.com Pty Ltd.", "940", NOW).id, "above-2026-12");
  assert.equal(rb(null, "151", NOW).id, "internetx-2026-12");
  assert.equal(rb("InterNetX GmbH", null, NOW).id, "internetx-2026-12");
  assert.equal(rb("easyDNS Technologies Inc.", "469", NOW).id, "easydns-2026-11");
  assert.equal(rb("Dominios.pt", null, NOW).id, "dominiospt-2026-12");
  assert.equal(rb("Megazone Corp., dba HOSTING.KR", "1489", NOW).id, "megazone-hostingkr-2026-12", "RDAP fn + IANA id as Verisign returns them");
  assert.equal(rb(null, "1489", NOW).id, "megazone-hostingkr-2026-12");
  assert.equal(rb("Megazone Co., Ltd.(http://HOSTING.KR)", null, NOW).id, "megazone-hostingkr-2026-12", "WHOIS-style name");
  assert.equal(rb("Gabia, Inc.", "244", NOW), null, "other Korean registrars are not flagged");
  assert.equal(rb("ABOVE.COM PTY LTD", null, NOW).id, "above-2026-12", "name match is whole words, case-insensitive");
  assert.equal(rb("NotAbove.com Inc.", null, NOW), null, "a longer word containing the name is not a match");
  for (const [n, i] of [["Cloudflare, Inc.", "1910"], ["Interdominios, Inc.", "818"], ["Above Average Names LLC", "9999"], ["Tucows Domains Inc.", "69"], [null, null], ["", ""]]) assert.equal(rb(n, i, NOW), null, n);
  const hit = rb("Above.com Pty Ltd.", "940", NOW);
  assert.ok(hit.advice.some(a => /2FA/.test(a)) && hit.advice.some(a => /transfer lock/i.test(a)) && hit.advice.some(a => /DS/.test(a)) && hit.advice.some(a => /Registry Lock/.test(a)));
  assert.equal(rb("Above.com Pty Ltd.", "940", Date.parse("2027-07-01T00:00:00Z")), null, "flag expires after the window");
});

test("scan (reg part): domain at a breached registrar gets a weighted warning with advice and source", async () => {
  pin();
  try {
    const W = await loadWorker("frontwarden");
    const j = await (await call(W, "/api/scan?domain=parked.example&part=reg", { KV: memKV() }, fakeNet(site("parked.example", "Above.com Pty Ltd.", "940")))).json();
    const c = j.checks.find(x => x.id === "registrar-breach");
    assert.ok(c, JSON.stringify(j.checks.map(x => x.id)));
    assert.equal(c.state, "warn"); assert.equal(c.weight, 10);
    assert.match(c.detail, /\bAbove\b/); assert.match(c.detail, /doesn't mean your domain was changed/);
    assert.match(c.fix, /2FA/); assert.match(c.fix, /transfer lock/i);
    assert.equal(c.incident.u, "https://domainnamewire.com/2026/12/22/above-com-hacked-credit-card-numbers-stolen/");
    assert.equal(j.meta.registrarBreach.id, "above-2026-12");
  } finally { unpin(); }
});

test("scan (reg part): registrar not on the list -> unscored pass, grade untouched", async () => {
  pin();
  try {
    const W = await loadWorker("frontwarden");
    const j = await (await call(W, "/api/scan?domain=good.example&part=reg", { KV: memKV() }, fakeNet(site("good.example", "Cloudflare, Inc.", "1910")))).json();
    const c = j.checks.find(x => x.id === "registrar-breach");
    assert.equal(c.state, "pass"); assert.equal(c.weight, 0); assert.equal(j.meta.registrarBreach, null);
  } finally { unpin(); }
});

test("status API: registrar_breach field is exposed and never changes the badge status", async () => {
  pin();
  try {
    const W = await loadWorker("frontwarden");
    const st = await (await call(W, "/api/status/parked.example", { KV: memKV() }, fakeNet(site("parked.example", "Above.com Pty Ltd.", "940")))).json();
    assert.equal(st.status, "ok", JSON.stringify(st.checks));
    assert.equal(st.registrar_breach.checked, true); assert.equal(st.registrar_breach.flagged, true);
    assert.equal(st.registrar_breach.iana_id, "940"); assert.equal(st.registrar_breach.breach.id, "above-2026-12");
    assert.ok(Array.isArray(st.registrar_breach.breach.advice));
    const v = await (await call(W, "/v/parked.example", { KV: memKV() }, fakeNet(site("parked.example", "Above.com Pty Ltd.", "940")))).text();
    assert.match(v, /Registrar notice/); assert.match(v, /No signs of hijacking/);

    const ok = await (await call(W, "/api/status/good.example", { KV: memKV() }, fakeNet(site("good.example", "Cloudflare, Inc.", "1910")))).json();
    assert.deepEqual([ok.registrar_breach.checked, ok.registrar_breach.flagged, ok.registrar_breach.breach], [true, false, null]);

    const down = site("good.example", "x", "1"); delete down.pages["https://rdap.test/domain/good.example"];
    const u = await (await call(W, "/api/status/good.example", { KV: memKV() }, fakeNet(down))).json();
    assert.equal(u.registrar_breach.checked, false); assert.equal(u.status, "ok", "an RDAP outage must not change status");
  } finally { unpin(); }
});

const ENV = (KV) => ({ KV, TG_TOKEN: "test-token", WEBHOOK_SECRET: "test-secret", ADMIN_CHAT_ID: "1" });
const tgLog = () => { const sent = []; return { sent, telegram: async (url, init) => { sent.push({ url, body: JSON.parse(init.body) }); return new Response(JSON.stringify({ ok: true, result: {} }), { headers: { "content-type": "application/json" } }); } }; };

test("monitor: watched domain on a breached registrar alerts once per breach (not every 5 min), key expires", async () => {
  pin();
  try {
    const W = await loadWorker("frontwarden-monitor"); const t = tgLog();
    globalThis.fetch = fakeNet({ telegram: t.telegram, ns: { "parked.example": ["ada.ns.cloudflare.com."] }, pages: { "https://parked.example/": "<html>ok</html>" } });
    const snap = { d: "parked.example", ok: { ns: true, reg: true }, ns: ["ada.ns.cloudflare.com"], reg: { status: ["clienttransferprohibited"], registrar: "Above.com Pty Ltd.", ianaId: "940", expiry: "2030-01-01T00:00:00Z" }, at: 1 };
    const KV = memKV({ doms: ["parked.example"], "dom:parked.example": { chats: [111], snap } });
    const r1 = await W.__t.cron(ENV(KV), NOW);
    assert.ok(r1.alerts.includes("registrarBreach"), JSON.stringify(r1));
    const r2 = await W.__t.cron(ENV(KV), NOW + 5 * 60 * 1000);
    const breachMsgs = t.sent.filter(s => /disclosed a breach/.test(s.body.text));
    assert.equal(breachMsgs.length, 1, "second run must not resend");
    assert.ok(breachMsgs[0].body.text.includes("Source:</b> https://domainnamewire.com"), breachMsgs[0].body.text); assert.match(breachMsgs[0].body.text, /2FA/);
    const put = KV.puts.find(p => p.k === "alerted:parked.example:registrarBreach:above-2026-12");
    assert.ok(put && put.opts && put.opts.expirationTtl > 86400 * 30, "dedup key must expire, after the flag window");
    void r2;
  } finally { unpin(); }
});

test("monitor: registrar not on the list -> no breach alert; summary mentions a flagged registrar", async () => {
  const W = await loadWorker("frontwarden-monitor");
  assert.equal(W.__t.breachAlertFor("good.example", { ok: { reg: true }, reg: { registrar: "Cloudflare, Inc.", ianaId: "1910", status: [] } }, NOW), null);
  assert.equal(W.__t.breachAlertFor("good.example", { ok: {}, reg: null }, NOW), null);
  pin();
  try {
    const s = { d: "x.example", ok: { reg: true }, reg: { registrar: "easyDNS Technologies Inc.", ianaId: "469", status: [] } };
    assert.match(W.__t.summary(s), /Registrar notice: easyDNS/);
  } finally { unpin(); }
});
