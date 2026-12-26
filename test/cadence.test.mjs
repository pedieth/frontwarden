// Cadence: with a long watch list every domain still gets checked within ~15 minutes (3 runs of the 5-minute cron),
// while each run stays under the free plan's 50 subrequests. Light NS probes never alert by themselves: a probe
// mismatch only moves that domain to the run's full snapshot, and alerts still come from diff() on that snapshot.
import test from "node:test";
import assert from "node:assert/strict";
import { loadWorker, memKV, fakeNet } from "./load.mjs";

const ENV = (KV) => ({ KV, TG_TOKEN: "test-token", WEBHOOK_SECRET: "test-secret", ADMIN_CHAT_ID: "1" });
const T0 = Date.UTC(2026, 11, 26, 0, 0), RUN = 5 * 60 * 1000;
const NS = ["ada.ns.cloudflare.com", "bob.ns.cloudflare.com"];
const list = Array.from({ length: 40 }, (_, i) => `d${String(i).padStart(2, "0")}.example`).sort();
const seedKV = () => memKV({ doms: list, ...Object.fromEntries(list.map(d => ["dom:" + d, { chats: [1], snap: { d, site: d, zone: d, ok: { ns: true }, ns: NS, at: 1 } }])) });
const nsMap = (over = {}) => Object.fromEntries(list.map(d => [d, (over[d] || NS).map(x => x + ".")]));
const pages = Object.fromEntries(list.map(d => [`https://${d}/`, "<html>ok</html>"]));
function tgLog() { const sent = []; return { sent, telegram: async (url, init) => { sent.push({ url, body: JSON.parse(init.body) }); return new Response(JSON.stringify({ ok: true, result: {} }), { headers: { "content-type": "application/json" } }); } }; }

test("cadence: 40 domains -> every domain NS-checked at least every 3 runs (15 min), each run under 50 subrequests", async () => {
  const W = await loadWorker("frontwarden-monitor"); const KV = seedKV(); const t = tgLog();
  const lastSeen = {}, gaps = [];
  for (let i = 0; i < 12; i++) {
    const log = []; globalThis.fetch = fakeNet({ ns: nsMap(), pages, log, telegram: t.telegram });
    const r = await W.__t.cron(ENV(KV), T0 + i * RUN);
    assert.equal(r.probe.n, 14, "ceil(40 / 3) probes per run");
    assert.ok(log.length < 50 && r.subreq < 50, `run ${i}: ${log.length} fetches, counted ${r.subreq}`);
    assert.equal(r.probe.escalated, null); assert.deepEqual(r.alerts, []);
    for (const d of r.probe.probed) { if (d in lastSeen) gaps.push(i - lastSeen[d]); else assert.ok(i <= 2, `${d} first probed only at run ${i}`); lastSeen[d] = i; }
  }
  assert.equal(Object.keys(lastSeen).length, 40, "every watched domain is probed");
  assert.ok(Math.max(...gaps) <= 3, `max gap between NS checks is ${Math.max(...gaps)} runs`);
  assert.equal(t.sent.length, 0, "probes never message anyone");
});

test("cadence: an NS hijack on a domain outside the rotation slot is snapshotted and alerted in the same run", async () => {
  const W = await loadWorker("frontwarden-monitor"); const KV = seedKV(); const t = tgLog();
  const when = T0; const slot = Math.floor(when / RUN); const rot = list[slot % list.length];
  const W0 = (slot * 14) % 40; const victim = list[(W0 + 5) % 40]; assert.notEqual(victim, rot);
  globalThis.fetch = fakeNet({ ns: nsMap({ [victim]: ["evil1.attacker.example", "evil2.attacker.example"] }), pages, telegram: t.telegram });
  const r = await W.__t.cron(ENV(KV), when);
  assert.deepEqual(r.probe.changed, [victim]); assert.equal(r.probe.escalated, victim);
  assert.equal(r.d, victim); assert.deepEqual(r.alerts, ["ns"]);
  assert.equal(t.sent.length, 1); assert.match(t.sent[0].body.text, /Nameservers changed/);
  // next run: nothing pending, back to the normal rotation, no repeat alert
  const r2 = await W.__t.cron(ENV(KV), when + RUN);
  assert.equal(r2.d, list[(slot + 1) % list.length]); assert.equal(t.sent.length, 1);
});

test("cadence: a probe-only divergence (one resolver) alerts nobody and is escalated only once", async () => {
  const W = await loadWorker("frontwarden-monitor"); const KV = seedKV(); const t = tgLog();
  const when = T0; const slot = Math.floor(when / RUN); const W0 = (slot * 14) % 40; const odd = list[(W0 + 3) % 40];
  const base = fakeNet({ ns: nsMap(), pages, telegram: t.telegram });
  let first = true; // only the probe (the first Cloudflare NS query for `odd`) sees a stale answer
  globalThis.fetch = async (input, init) => {
    const u = new URL(typeof input === "string" ? input : input.url);
    if (first && u.hostname === "cloudflare-dns.com" && u.searchParams.get("name") === odd && u.searchParams.get("type") === "NS") { first = false; return new Response(JSON.stringify({ Status: 0, Answer: [{ name: odd + ".", type: 2, TTL: 300, data: "old.ns.example." }] }), { headers: { "content-type": "application/json" } }); }
    return base(input, init);
  };
  const r = await W.__t.cron(ENV(KV), when);
  assert.equal(r.probe.escalated, odd); assert.equal(r.d, odd); assert.deepEqual(r.alerts, []); assert.equal(t.sent.length, 0);
  // the same stale answer on the next probe pass is known: not escalated again
  globalThis.fetch = async (input, init) => {
    const u = new URL(typeof input === "string" ? input : input.url);
    if (u.hostname === "cloudflare-dns.com" && u.searchParams.get("name") === odd && u.searchParams.get("type") === "NS") return new Response(JSON.stringify({ Status: 0, Answer: [{ name: odd + ".", type: 2, TTL: 300, data: "old.ns.example." }] }), { headers: { "content-type": "application/json" } });
    return base(input, init);
  };
  const r2 = await W.__t.cron(ENV(KV), when + 3 * RUN); // same probe window offset comes round again
  assert.ok(r2.probe.probed.includes(odd)); assert.deepEqual(r2.probe.changed, []); assert.equal(r2.probe.escalated, null);
  assert.equal(t.sent.length, 0);
});

test("cadence: probes scale with the list (1 domain -> 1 probe, 50 -> 17) and never exceed PROBE_MAX", async () => {
  const W = await loadWorker("frontwarden-monitor");
  for (const [n, want] of [[1, 1], [3, 1], [23, 8], [40, 14], [50, 17], [120, 17]]) {
    const ds = Array.from({ length: n }, (_, i) => `p${String(i).padStart(3, "0")}.example`).sort();
    const KV = memKV({ doms: ds, ...Object.fromEntries(ds.map(d => ["dom:" + d, { chats: [1], snap: { d, site: d, zone: d, ok: { ns: true }, ns: NS, at: 1 } }])) });
    const log = []; globalThis.fetch = fakeNet({ ns: Object.fromEntries(ds.map(d => [d, NS.map(x => x + ".")])), pages: Object.fromEntries(ds.map(d => [`https://${d}/`, "<html>ok</html>"])), log });
    const r = await W.__t.cron(ENV(KV), T0);
    assert.equal(r.probe.n, want, `${n} domains`); assert.ok(log.length < 50, `${n} domains: ${log.length} fetches`);
  }
});
