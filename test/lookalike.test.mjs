// faroo.xyz false alarm (2026-12-29): froo.xyz fired "New lookalike domain on faroo.xyz: froo.xyz now exists, HTTPS
// cert issued 2026-11-15 ... Report it to MetaMask, SEAL 911, registrar abuse" while https://froo.xyz/ was only a
// spaceship.com "for sale" page (fixture: the real body fetched 2026-12-29). Lookalikes are now fetched and
// classified; only suspicious ones get the full alert, parked ones get one silent line and are re-checked, and one
// that later turns suspicious alarms then. No test sends a real Telegram message (fetch is stubbed).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadWorker, memKV, fakeNet, ROOT } from "./load.mjs";

const FROO = readFileSync(join(ROOT, "test", "fixtures", "froo-xyz-spaceship-forsale.html"), "utf8");
const D = "faroo.xyz", V = "froo.xyz";
const ENV = KV => ({ KV, TG_TOKEN: "test-token", WEBHOOK_SECRET: "test-secret", ADMIN_CHAT_ID: "1" });
const WALLET = `<html><head><title>Faroo | Claim your airdrop</title></head><body><div id="app"></div><button id="c">Connect Wallet</button>
<script>document.getElementById("c").onclick = async () => { const a = await window.ethereum.request({ method: "eth_requestAccounts" }); };</script></body></html>`;
const PLAIN_SITE = `<html><head><title>Froo Bakery</title></head><body><h1>Froo Bakery</h1><p>Fresh bread every morning in Lisbon. Open 7 to 19, closed Sundays. Call us to order cakes.</p></body></html>`;

function tgLog() { const sent = []; return { sent, telegram: async (url, init) => { sent.push(JSON.parse(init.body)); return new Response(JSON.stringify({ ok: true, result: {} }), { headers: { "content-type": "application/json" } }); } }; }
const loud = t => t.sent.filter(m => !m.disable_notification);
const quiet = t => t.sent.filter(m => m.disable_notification);
const cs = { "https://api.certspotter.com/v1/issuances?domain=froo.xyz&include_subdomains=true&expand=dns_names&expand=issuer": { body: JSON.stringify([{ id: "1", not_before: "2026-11-15T00:00:00Z", dns_names: [V], issuer: { friendly_name: "Let's Encrypt" } }]), headers: { "content-type": "application/json" } } };

let W, SLOT, RECHECK;
// SLOT: a lookalike-rotation turn k that runs the DNS batch holding froo.xyz (every 3rd turn re-checks pages instead)
test.before(async () => {
  W = await loadWorker("frontwarden-monitor"); const vs = W.__t.lookalikes(D); const i = vs.indexOf(V); assert.ok(i >= 0);
  const nb = Math.ceil(vs.length / 10), want = Math.floor(i / 10);
  for (let k = 0; k < 200 && SLOT === undefined; k++) if (k % 3 !== 2 && (k - Math.floor((k + 1) / 3)) % nb === want) SLOT = k;
  RECHECK = 2; assert.ok(SLOT !== undefined);
});

async function batch(KV, t, page, { exists = true, left, k = SLOT, mode } = {}) {
  const pages = { ...cs }; if (page !== undefined) pages[`https://${V}/`] = page;
  globalThis.fetch = fakeNet({ ns: exists ? { [V]: ["ns1.spaceship.net."] } : {}, pages, telegram: t.telegram });
  const rec = JSON.parse(KV.m.get(`dom:${D}`));
  return W.__t.lookalikeBatch(ENV(KV), D, rec, k, left, mode);
}
const seed = (lk) => memKV({ doms: [D], [`dom:${D}`]: { chats: [1] }, ...(lk ? { [`lk:${D}`]: lk } : {}) });
const lkOf = KV => JSON.parse(KV.m.get(`lk:${D}`));
const firstPass = () => ({ known: {}, passes: 1, seen: [] });

test("classify: the real froo.xyz spaceship 'for sale' page is parked, not suspicious", () => {
  const c = W.__t.classifyLookalike(V, D, { html: FROO, url: `https://${V}/`, hops: [] });
  assert.equal(c.c, "parked"); assert.match(c.why[0], /Spaceship/);
});

test("classify: common parking / marketplace pages are parked", () => {
  const cases = [
    `<html><title>froo.xyz</title><body>Own froo.xyz today. Secure checkout.</body></html>`,
    `<html><body>This domain may be for sale! <a href="https://sedo.com/search/details/?domain=froo.xyz">Make an offer</a></body></html>`,
    `<html><body><script>window.location.href="/lander"</script></body></html>`,
    `<html><body>Buy this domain. <a href="https://www.hugedomains.com/domain_profile.cfm?d=froo.xyz">HugeDomains</a></body></html>`,
    `<html><body><a href="https://dan.com/buy-domain/froo.xyz">froo.xyz is for sale</a></body></html>`,
  ];
  for (const html of cases) assert.equal(W.__t.classifyLookalike(V, D, { html, hops: [] }).c, "parked", html);
  assert.equal(W.__t.classifyLookalike(V, D, { html: "", hops: ["https://www.afternic.com/forsale/froo.xyz?traffic_type=TDFS"] }).c, "parked");
  assert.equal(W.__t.classifyLookalike(V, D, { html: "<html><body></body></html>", hops: [] }).c, "empty");
});

test("classify: wallet-connect, seed-phrase forms, drainer redirects and brand copies are suspicious", () => {
  assert.equal(W.__t.classifyLookalike(V, D, { html: WALLET, hops: [] }).c, "suspicious");
  assert.equal(W.__t.classifyLookalike(V, D, { html: `<html><body><form><p>Enter your 12-word recovery phrase to validate your wallet</p><textarea name=s></textarea></form></body></html>`, hops: [] }).c, "suspicious");
  assert.equal(W.__t.classifyLookalike(V, D, { html: "", hops: ["https://faroo-rewards.top/claim"] }).c, "suspicious");
  assert.equal(W.__t.classifyLookalike(V, D, { html: `<html><head><title>Faroo App</title></head><body>${"x ".repeat(40)}</body></html>`, hops: [] }).c, "suspicious");
  // a parked page with wallet code is suspicious: strong signs beat parking markers
  assert.equal(W.__t.classifyLookalike(V, D, { html: FROO.replace("</body>", `<script>window.ethereum.request({method:"eth_requestAccounts"})</script></body>`), hops: [] }).c, "suspicious");
  // a TLD variant naturally carries the name, an unrelated site is not suspicious, a redirect to the target is the owner
  assert.equal(W.__t.classifyLookalike("faroo.com", D, { html: `<html><title>Faroo - fresh fruit delivery</title><body>${"We deliver fresh fruit across the city every day. ".repeat(3)}</body></html>`, hops: [] }).c, "site");
  assert.equal(W.__t.classifyLookalike(V, D, { html: PLAIN_SITE, hops: [] }).c, "site");
  assert.equal(W.__t.classifyLookalike(V, D, { html: "", hops: ["https://faroo.xyz/"] }).c, "owner");
});

test("regression 2026-12-29: a new parked lookalike (froo.xyz) sends no alarm, one silent line, and is recorded as parked", async () => {
  const KV = seed(firstPass()); const t = tgLog();
  const r = await batch(KV, t, FROO);
  assert.deepEqual(r.fresh, [V]);
  assert.equal(loud(t).length, 0, "no loud alert");
  assert.equal(quiet(t).length, 1); assert.match(quiet(t)[0].text, /froo\.xyz/); assert.doesNotMatch(quiet(t)[0].text, /MetaMask|SEAL 911/);
  assert.equal(lkOf(KV).cls[V].c, "parked");
  // later runs: still parked, nothing sent again
  for (let i = 0; i < 4; i++) await batch(KV, t, FROO);
  assert.equal(t.sent.length, 1); assert.equal(lkOf(KV).cls[V].c, "parked");
});

test("regression 2026-12-29: froo.xyz as stored live (known, already alerted, no class) is classified parked silently", async () => {
  const KV = seed({ known: { "aroo.xyz": 1798342233974, [V]: 1798534227476 }, passes: 1, seen: [0, 1, 2, 3, 4, 5, 6, 7] }); const t = tgLog();
  await batch(KV, t, FROO);
  assert.equal(t.sent.length, 0);
  assert.equal(lkOf(KV).cls[V].c, "parked");
});

test("a parked lookalike that later shows wallet connect alarms with the full report advice, once", async () => {
  const KV = seed(firstPass()); const t = tgLog();
  await batch(KV, t, FROO); assert.equal(loud(t).length, 0);
  await batch(KV, t, { status: 503, body: "" }); // down for a run: keeps 'parked', no alert
  assert.equal(lkOf(KV).cls[V].c, "parked"); assert.equal(loud(t).length, 0);
  await batch(KV, t, WALLET);
  assert.equal(loud(t).length, 1);
  assert.match(loud(t)[0].text, /Lookalike domain turned suspicious on faroo\.xyz/);
  assert.match(loud(t)[0].text, /was parked/); assert.match(loud(t)[0].text, /wallet-connect code/);
  assert.match(loud(t)[0].text, /MetaMask .*SEAL 911/);
  assert.equal(lkOf(KV).cls[V].c, "suspicious");
  // stays suspicious, goes briefly unreachable, comes back: no repeat alarm
  await batch(KV, t, WALLET); await batch(KV, t, undefined); await batch(KV, t, WALLET);
  assert.equal(loud(t).length, 1); assert.equal(lkOf(KV).cls[V].c, "suspicious");
});

test("a new suspicious lookalike gets the full alert (cert date, signs, report advice)", async () => {
  const KV = seed(firstPass()); const t = tgLog();
  await batch(KV, t, WALLET);
  assert.equal(loud(t).length, 1); assert.equal(quiet(t).length, 0);
  assert.match(loud(t)[0].text, /New lookalike domain with phishing signs on faroo\.xyz/);
  assert.match(loud(t)[0].text, /HTTPS cert issued 2026-11-15/);
  assert.match(loud(t)[0].text, /MetaMask .*SEAL 911/);
});

test("a redirect to a drainer-style landing page alarms; a redirect to a marketplace is parked", async () => {
  let KV = seed(firstPass()), t = tgLog();
  await batch(KV, t, { status: 302, headers: { location: "https://faroo-airdrop.top/claim?ref=x" } });
  assert.equal(loud(t).length, 1); assert.match(loud(t)[0].text, /redirects to https:\/\/faroo-airdrop\.top\/claim/);
  KV = seed(firstPass()); t = tgLog();
  await batch(KV, t, { status: 301, headers: { location: "https://www.afternic.com/forsale/froo.xyz" } });
  assert.equal(loud(t).length, 0); assert.equal(lkOf(KV).cls[V].c, "parked");
});

test("the first pass (baseline) still sends nothing, and no page fetch happens without subrequest budget", async () => {
  const KV = seed({ known: {}, passes: 0, seen: [] }); const t = tgLog();
  await batch(KV, t, WALLET); assert.equal(t.sent.length, 0);
  const KV2 = seed(firstPass()); const t2 = tgLog(); const log = [];
  await batch(KV2, t2, WALLET, { left: () => 3 });
  assert.equal(t2.sent.length, 0); assert.equal(lkOf(KV2).cls[V].c, "new", "deferred to a run with budget");
  assert.deepEqual(JSON.parse(KV2.m.get("lk:due")), [D], "queued for the next run");
  const r = await batch(KV2, t2, WALLET, { k: 0, mode: "due" });
  assert.equal(r.mode, "new-check"); assert.equal(loud(t2).length, 1);
  assert.deepEqual(JSON.parse(KV2.m.get("lk:due")), [], "dequeued once checked");
});

test("every 3rd lookalike turn re-checks known pages without a DNS batch; no batch index is ever skipped", async () => {
  const KV = seed({ known: { [V]: 1798534227476 }, passes: 1, seen: [0, 1, 2, 3, 4, 5, 6, 7], cls: { [V]: { c: "parked", why: ["for sale"], at: 1, since: 1 } } }); const t = tgLog();
  const r = await batch(KV, t, WALLET, { k: RECHECK, exists: false });
  assert.equal(r.mode, "recheck"); assert.match(r.pages, /froo\.xyz:suspicious/);
  assert.equal(loud(t).length, 1); assert.match(loud(t)[0].text, /turned suspicious/);
  const nb = Math.ceil(W.__t.lookalikes(D).length / 10); const seen = new Set();
  for (let k = 0; k < 3 * nb; k++) if (k % 3 !== 2) seen.add((k - Math.floor((k + 1) / 3)) % nb);
  assert.equal(seen.size, nb);
});

test("cron: a queued new lookalike is checked on the next run, alarms if suspicious, and stays under 50 subrequests", async () => {
  const KV = memKV({ doms: [D], [`dom:${D}`]: { chats: [1], snap: { d: D, site: D, zone: D, at: 1, ok: { ns: true }, ns: ["ns1.example."] } },
    [`lk:${D}`]: { known: { [V]: 1 }, passes: 1, seen: [], cls: { [V]: { c: "new", at: 0 } } }, "lk:due": [D] });
  const t = tgLog(); const log = [];
  globalThis.fetch = fakeNet({ ns: { [D]: ["ns1.example."], [V]: ["ns1.spaceship.net."] }, pages: { ...cs, [`https://${V}/`]: WALLET, [`https://${D}/`]: "<html>ok</html>" }, telegram: t.telegram, log });
  const r = await W.__t.cron(ENV(KV), Date.UTC(2026, 11, 29, 11, 0));
  assert.equal(r.lk.mode, "new-check"); assert.ok(r.subreq < 50, `subrequests ${r.subreq}`);
  const lkMsgs = loud(t).filter(m => /lookalike/i.test(m.text)); // the snapshot of faroo.xyz itself may alert on its own (fake net)
  assert.equal(lkMsgs.length, 1, loud(t).map(m => m.text.slice(0, 80)).join(" || ")); assert.match(lkMsgs[0].text, /New lookalike domain with phishing signs/);
  assert.deepEqual(JSON.parse(KV.m.get("lk:due")), []);
});
