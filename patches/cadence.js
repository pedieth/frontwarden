// ---------- cadence: light NS probes every run, full snapshot in rotation (2026-12-26) ----------
// Free plan: 50 subrequests per invocation. A full snapshot costs ~20 and a lookalike batch ~10, so only one full
// snapshot fits per 5-minute run. On top of it every run makes ONE DoH NS query (Cloudflare) for the next
// probesPerRun(n) domains, so each watched domain gets an NS check at least every PROBE_EVERY_MS (up to PROBE_MAX per
// run). A probe never alerts: when its answer differs from the stored snapshot (or the zone is NXDOMAIN) the domain
// gets the run's full snapshot instead of the rotation domain, and alerts come only from that snapshot's diff().
const PROBE_EVERY_MS = 15 * 60 * 1000, PROBE_MAX = 17, SUBREQ_CAP = 50, LK_RESERVE = 14;
function probesPerRun(n) { return Math.min(n, PROBE_MAX, Math.ceil(n * SLOT_MS / PROBE_EVERY_MS)); }
function probeWindow(doms, slot) { const np = probesPerRun(doms.length), st = (slot * np) % doms.length; return Array.from({ length: np }, (_, i) => doms[(st + i) % doms.length]); }
async function nsProbe(rec) {
  const s = rec && rec.snap; if (!s || !s.ok || !s.ok.ns || !Array.isArray(s.ns) || !s.zone) return null;
  let v; try { v = await dohOnce("cloudflare", s.zone, "NS", false); } catch { return null; }
  const base = s.ns.join();
  if (v.Status === 3) return { changed: true, ans: "NXDOMAIN" };
  if (v.Status !== 0) return null;
  const ans = [...new Set(recs(v, "NS"))].sort().join(); if (!ans) return null;
  const known = ans === base || (rec.probeNs && rec.probeNs.base === base && rec.probeNs.seen === ans); // a divergence a full snapshot already checked
  return { changed: !known, ans };
}
async function cron(env, when) {
  // count this invocation's subrequests (1 = scheduled()'s keep-warm ping); if fetch can't be wrapped, count nothing
  const f0 = globalThis.fetch; let used = 1, wrapped = false;
  try { globalThis.fetch = (...a) => { used++; return f0(...a); }; wrapped = globalThis.fetch !== f0; } catch {}
  try { return await cronRun(env, when, () => used); } finally { if (wrapped) globalThis.fetch = f0; }
}
async function cronRun(env, when, used) {
  try { await monthly(env, when); } catch (e) { console.log("monthly error", e && e.message); }
  const doms = await domList(env); if (!doms.length) return { idle: true };
  const slot = Math.floor(when / SLOT_MS);
  // 1. light NS probes (one DoH query each, no retry, no alerts)
  const probed = probeWindow(doms, slot);
  const pr = await Promise.all(probed.map(async x => { const r = await getJ(env, "dom:" + x); return [x, r && r.chats && r.chats.length ? await nsProbe(r) : null]; }));
  const changed = pr.filter(([, p]) => p && p.changed).map(([x]) => x); const probeAns = Object.fromEntries(pr.filter(([, p]) => p).map(([x, p]) => [x, p.ans]));
  const prevDue = await getJ(env, "probe:due", []); const due = prevDue.filter(x => doms.includes(x));
  for (const x of changed) if (!due.includes(x)) due.push(x);
  // 2. one full snapshot: a domain a probe flagged first, else the rotation domain
  const rot = doms[slot % doms.length]; const d = due.length ? due[0] : rot; const escalated = d !== rot || changed.includes(d);
  const rest = due.filter(x => x !== d); if (JSON.stringify(rest) !== JSON.stringify(prevDue)) await env.KV.put("probe:due", JSON.stringify(rest), { expirationTtl: 3600 });
  const probe = { n: probed.length, probed, changed, escalated: escalated ? d : null };
  const rec = await getJ(env, "dom:" + d); if (!rec || !rec.chats.length) return { skip: d, probe, subreq: used() };
  const n = await snapshot(d, env, rec.snap, { cert: !rec.snap?.ok?.cert || Math.floor(slot / doms.length) % 6 === 0 });
  const alerts = rec.snap ? diff(rec.snap, n) : [];
  // keep previous known values for sources that failed this run (never treat failure as change)
  const merged = { ...n }; for (const k of ["ns", "ds", "reg", "a", "cert", "web"]) if (!n.ok[k] && rec.snap?.ok?.[k]) { merged.ok[k] = true; if (k === "a") { merged.ips = rec.snap.ips; merged.asns = rec.snap.asns; merged.asnOf = rec.snap.asnOf; } else if (k === "web") { merged.tp = rec.snap.tp; merged.tpHosts = rec.snap.tpHosts; merged.drainer = rec.snap.drainer; } else if (k === "cert") { merged.cert = rec.snap.cert; merged.issuers = rec.snap.issuers; } else merged[k] = rec.snap[k]; }
  if (merged.issuers && rec.snap?.issuers) merged.issuers = [...new Set([...rec.snap.issuers, ...merged.issuers])].sort();
  if (merged.tpHosts && rec.snap?.tpHosts) merged.tpHosts = [...new Set(merged.tpHosts)].sort();
  { const ba = breachAlertFor(d, merged); if (ba) alerts.push(ba); } // deduped by its own key: sent once per domain per breach
  if (alerts.length) await alertChats(env, d, rec, alerts);
  const material = !rec.snap || alerts.length || JSON.stringify(strip(rec.snap)) !== JSON.stringify(strip(merged));
  const changedKeys = rec.snap ? Object.keys({ ...strip(rec.snap), ...strip(merged) }).filter(k => JSON.stringify(strip(rec.snap)[k]) !== JSON.stringify(strip(merged)[k])) : ["new"];
  if (material) rec.snap = merged;
  // remember the probe answer this full snapshot was run for, so the same divergence is not re-escalated every pass
  const pn = escalated && probeAns[d] && merged.ok?.ns && Array.isArray(merged.ns) ? { base: merged.ns.join(), seen: probeAns[d] } : null;
  if (pn) rec.probeNs = pn;
  if (material || pn) await putJ(env, "dom:" + d, rec);
  // 3. lookalikes: separate domain in rotation, only if the subrequest budget still allows a batch
  const d2 = doms[(slot + Math.floor(doms.length / 2)) % doms.length];
  let lkr = null;
  if (used() + LK_RESERVE <= SUBREQ_CAP) { const rec2 = d2 === d ? rec : await getJ(env, "dom:" + d2); lkr = rec2 ? await lookalikeBatch(env, d2, rec2, Math.floor(slot / doms.length)) : null; }
  else lkr = "skipped: subrequest budget";
  return { d, alerts: alerts.map(a => a.type), wrote: !!(material || pn), changedKeys, lookalikes: d2, lk: lkr, probe, subreq: used() };
}
