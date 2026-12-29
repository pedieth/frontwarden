// ---------- lookalike page classification (2026-12-29) ----------
// A registered lookalike is not phishing by itself: most are parked or listed for sale (froo.xyz for faroo.xyz was a
// spaceship.com "for sale" page and fired the full "Report it" alert). Each lookalike's homepage is fetched (short
// timeout, at most 3 hops + 1 script) and classified:
//   suspicious: wallet-connect / web3 code, drainer code, a form asking for a seed phrase or private key, a redirect
//               to a claim/airdrop/connect-wallet style URL, on MetaMask's list, or (for a typo of the name) the
//               target's brand in its title / logo, or images hot-linked from the target. -> full alert.
//   parked:     for-sale / parking page (sedo, dan.com, afternic, godaddy, bodis, parkingcrew, above.com,
//               hugedomains, atom.com, spaceship, namecheap ...). empty: (near-)empty page. site: some other site.
//   owner:      redirects to the watched domain itself (defensive registration). none: no website answers.
// Only suspicious ones alarm. A newly found non-suspicious lookalike gets one silent (no notification) line. Every
// known lookalike is re-checked in rotation with the run's leftover subrequests, and one that turns suspicious
// later alarms then. Lookalikes known before this change are classified silently the first time (baseline: they
// were already alerted, or were part of the first pass).
const LK_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const LK_CHECKS = 2, LK_TIMEOUT = 6000, LK_BODY_MAX = 300000, LK_QUIET_TTL = 7 * 86400;
const LK_MARKETS = [
  [/sedo(parking)?\.com|\bsedo\b/i, "Sedo"], [/\bdan\.com\b/i, "Dan.com"], [/afternic\.com|\bafternic\b/i, "Afternic"],
  [/godaddy\.com\/(domainsearch|forsale|domain-?auctions|domains\/)|img\d*\.wsimg\.com\/parking|parked free,? courtesy of godaddy|godaddy auctions/i, "GoDaddy"],
  [/bodis\.com|\bbodis\b/i, "Bodis"], [/parkingcrew\.(net|com)/i, "ParkingCrew"], [/\babove\.com\b/i, "Above.com"],
  [/hugedomains\.com/i, "HugeDomains"], [/\batom\.com\b|squadhelp\.com/i, "Atom"],
  [/forsale\.spaceship(-cdn)?\.com|listed with spaceship\.com|spaceship\.com\/domain-search/i, "Spaceship"],
  [/parkingpage\.namecheap\.com|namecheap\.com\/domains\/registration|namecheap parking/i, "Namecheap"],
  [/undeveloped\.com|efty\.com|domainmarket\.com|buydomains\.com|brandbucket\.com|perfectdomain\.com|domainnamesales\.com|uniregistry\.com|epik\.com\/(domain|forsale)|porkbun\.com\/(parked|checkout)|parklogic|skenzo|voodoo\.com\/|dynadot\.com\/market|sav\.com\/(domain|forsale)/i, "a domain marketplace"],
];
const LK_PARK_TEXT = /\b(this|the) domain( name)?\b[^.<]{0,40}\b(is|may be|might be) (for sale|available)\b|\bdomain (is )?for sale\b|\bfor sale\b|buy this domain|make (an|me an|your) offer|\bown [a-z0-9][a-z0-9.-]*\.[a-z]{2,} today\b|get this domain|inquire about this domain|is available for (purchase|sale)|\bparked (free|domain|by)\b|\bdomain parking\b|related search(es| topics)?\b|sponsored (listings|links|results)|has expired and may be renewed|\bdomain (has )?expired\b|\b(launching|coming) soon\b|under construction/i;
const LK_PARK_URL = /\/lander\b|\/\/ww\d+\.|[?&](tm|subid)=|\/(forsale|for-sale|domain-for-sale|buy-domain)\b/i;
const LK_SEED = /\b(seed|recovery|secret|mnemonic|backup|wallet)\s*(phrase|words?)\b|\bprivate\s*key\b|\b(12|24)[\s-]*words?\b|\bkeystore\b/i;
const LK_WEB3 = /window\.ethereum|eth_requestAccounts|wallet_switchEthereumChain|eth_signTypedData|walletconnect|web3modal|rainbowkit|\bwagmi\b|@reown|reown\.com|\bappkit\b|solana\/wallet-adapter|window\.solana|window\.phantom|phantom\.app\/ul|\bconnectWallet\b|connect[\s_-]*(your\s+)?wallet|wallet[\s_-]*connect/i;
const LK_BAD_PATH = /(claim|airdrop|reward|giveaway|drop|connect-?wallet|wallet-?connect|revoke|migrat|restore|rectif|validat|sync-?wallet|dapp|bridge-?fix)/i;
function lkMarket(s) { for (const [re, name] of LK_MARKETS) if (re.test(s)) return name; return null; }
function lkVisible(html) { return (html || "").replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(); }
function lkTitle(html) {
  const out = []; const t = (html || "").match(/<title[^>]*>([\s\S]{0,300}?)<\/title>/i); if (t) out.push(t[1]);
  for (const m of (html || "").matchAll(/<meta\b[^>]*(?:property|name)=["'](?:og:site_name|og:title|application-name|apple-mobile-web-app-title|twitter:title)["'][^>]*>/gi)) { const c = m[0].match(/content=["']([^"']{0,200})["']/i); if (c) out.push(c[1]); }
  for (const m of (html || "").matchAll(/<img\b[^>]*\balt=["']([^"']{1,80})["']/gi)) out.push(m[1]);
  return out.join(" | ");
}
function lkHost(u) { try { return new URL(u).hostname.toLowerCase(); } catch { return ""; } }
function lkHops(hops, v) { return (hops || []).map(u => ({ u, h: lkHost(u) })).filter(x => x.h); }
// page: { html, url, hops: [urls], script: text|null, err } ; target: the watched domain (apex)
function classifyLookalike(v, target, page) {
  const why = [], strong = []; const html = page.html || "", hops = lkHops(page.hops, v);
  const tl = target.slice(0, -(pslSplit(target, false).suffix.length + 1)), vl = v.slice(0, -(pslSplit(v, false).suffix.length + 1));
  if (MM_CACHE && MM_CACHE.bl && (MM_CACHE.bl.has(v) || MM_CACHE.bl.has("www." + v))) strong.push("on MetaMask's phishing list");
  // redirects: to the target itself (defensive), to a marketplace (parked), or to a drainer-style landing page
  const owner = hops.length && hops.every(x => x.h === target || x.h.endsWith("." + target) || x.h === v || x.h.endsWith("." + v)) && hops.some(x => x.h === target || x.h.endsWith("." + target));
  for (const x of hops) { if (x.h === target || x.h.endsWith("." + target) || x.h === v || x.h.endsWith("." + v) || lkMarket(x.u) || LK_PARK_URL.test(x.u)) continue; if (LK_BAD_PATH.test(x.u.replace(/^https?:\/\//, ""))) { strong.push(`redirects to ${x.u.slice(0, 120)}`); break; } if (MM_CACHE && MM_CACHE.bl && MM_CACHE.bl.has(x.h)) { strong.push(`redirects to ${x.h} (on MetaMask's phishing list)`); break; } }
  const text = lkVisible(html), title = lkTitle(html);
  const code = html + "\n" + (page.script || "");
  if (LK_SEED.test(text + " " + title) && /<(input|textarea)\b/i.test(html)) strong.push("asks for a seed phrase or private key");
  const w = code.match(LK_WEB3); if (w) strong.push(`wallet-connect code (${w[0].slice(0, 40)})`);
  try { const dr = scanJS(inlineScripts(html) + "\n" + (page.script || ""), v, v).filter(f => f.level === "strong"); if (dr.length) strong.push(`drainer code (${dr[0].detail.slice(0, 80)})`); } catch {}
  const market = lkMarket(code) || hops.map(x => lkMarket(x.u)).find(Boolean) || null;
  const parked = !!market || LK_PARK_TEXT.test(text + " " + title) || hops.some(x => LK_PARK_URL.test(x.u)) || /location(\.href)?\s*=\s*["'][^"']*\/lander\b/i.test(html);
  // brand copy: only for a different label (a TLD variant naturally carries the name), or images/icons hot-linked from the target
  const brand = [];
  if (vl !== tl && tl.length >= 4 && new RegExp(`(^|[^a-z0-9])${tl.replace(/[^a-z0-9]/g, "[^a-z0-9]?")}([^a-z0-9]|$)`, "i").test(title)) brand.push(`uses the "${tl}" name in its title or logo`);
  const tgtEsc = target.replace(/\./g, "\\.");
  if (new RegExp(`<(img|link|source)\\b[^>]*(src|href)=["']https?:\\/\\/([a-z0-9-]+\\.)*${tgtEsc}\\/`, "i").test(html)) brand.push(`loads images or icons from ${target}`);
  if (strong.length) return { c: "suspicious", why: [...strong, ...brand].slice(0, 4) };
  if (parked) return { c: "parked", why: [market ? `for sale or parked (${market})` : "for sale or parked"] };
  if (owner) return { c: "owner", why: [`redirects to ${target}`] };
  if (brand.length) return { c: "suspicious", why: brand.slice(0, 4) };
  if (page.err) return { c: "none", why: [page.err] };
  if (text.length < 30 && !page.script && !/<script\b[^>]*\bsrc=/i.test(html)) return { c: "empty", why: ["empty page"] };
  return { c: "site", why: [`a website with no wallet or phishing signs${title ? ` ("${title.slice(0, 60).trim()}")` : ""}`] };
}
// fetch the lookalike's homepage: https first (http if https fails), manual redirects (each hop is a subrequest),
// and for a script-only page (SPA) its first same-host script, since a drainer app can render everything in JS
async function lkFetch(v, target, left) {
  const hops = []; let url = `https://${v}/`, triedHttp = false;
  for (let i = 0; i < 4; i++) {
    if (left() < 1) return { err: "budget", hops };
    let r; try { r = await tfetch(url, { redirect: "manual", headers: { "user-agent": LK_UA, accept: "text/html,application/xhtml+xml,*/*" } }, LK_TIMEOUT); }
    catch { if (!hops.length && !triedHttp) { triedHttp = true; url = `http://${v}/`; continue; } return { err: "no website answers", hops }; }
    const loc = r.headers.get("location");
    if (r.status >= 300 && r.status < 400 && loc) {
      let next; try { next = new URL(loc, url).href; } catch { return { err: "bad redirect", hops }; }
      hops.push(next); const h = lkHost(next);
      // stop at a marketplace, at the target itself, or at a drainer-style URL: the URL already says what it is
      if (lkMarket(next) || LK_PARK_URL.test(next) || h === target || h.endsWith("." + target) || (!(h === v || h.endsWith("." + v)) && LK_BAD_PATH.test(next.replace(/^https?:\/\//, "")))) return { hops, url: next, html: "" };
      url = next; continue;
    }
    let html = ""; try { html = (await r.text()).slice(0, LK_BODY_MAX); } catch {}
    if (r.status >= 500 && !html.trim()) return { err: `no website answers (HTTP ${r.status})`, hops };
    let script = null;
    if (lkVisible(html).length < 200 && left() >= 1) {
      const host = lkHost(url); const s = scriptSrcs(html, url).map(x => (typeof x === "string" ? x : x.url || x.src)).filter(u => u && (lkHost(u) === host || lkHost(u).endsWith("." + v)))[0];
      if (s) { try { const sr = await tfetch(s, { headers: { "user-agent": LK_UA } }, LK_TIMEOUT); if (sr.ok) script = (await sr.text()).slice(0, 600000); } catch {} }
    }
    return { url, hops, html, script, status: r.status };
  }
  return { err: "too many redirects", hops };
}
const LK_LABEL = { parked: "parked / for sale", empty: "an empty page", site: "an unrelated-looking site", none: "registered with no website", owner: "redirecting to you", new: "new" };
async function lkQuiet(env, d, rec, v, cls) {
  const k = `alerted:${d}:lkq:${v}`; if (await env.KV.get(k)) return; await env.KV.put(k, "1", { expirationTtl: LK_QUIET_TTL });
  const t = `ℹ <b>Lookalike registered: ${esc(v)}</b> (looks like ${esc(d)})\n${esc(LK_LABEL[cls.c] || cls.c)}: ${esc(cls.why.join("; "))}. No wallet or phishing signs, so nothing to report. I'll keep checking it and alert if that changes.`;
  for (const chat of rec.chats) { const r = await tg(env, "sendMessage", { chat_id: chat, text: t, parse_mode: "HTML", disable_web_page_preview: true, disable_notification: true }); if (!r.ok) console.log("quiet send fail", chat, r.description); }
}
async function lkCheck(env, d, rec, v, prev, left) {
  const page = await lkFetch(v, apex(d), left); if (page.err === "budget") return null;
  let cls = classifyLookalike(v, apex(d), page); const now = Date.now();
  // a fetch that failed never overwrites what an earlier check saw (no suspicious -> none -> suspicious re-alarm)
  if (cls.c === "none" && prev && prev.c && prev.c !== "new" && prev.c !== "none") cls = { c: prev.c, why: prev.why || [] };
  const next = { c: cls.c, why: cls.why.slice(0, 4), at: now, since: prev && prev.c === cls.c && prev.since ? prev.since : now };
  if (prev && prev.c === "new") {
    if (cls.c === "suspicious") {
      const c = left() >= 1 + rec.chats.length ? await certSpotter(v, true, 1) : null; const nbf = c && c.length ? c.map(x => x.not_before).sort().pop() : null;
      await alertChats(env, d, rec, [{ type: "lookalike", head: "New lookalike domain with phishing signs", detail: `${v} now exists${nbf ? `, HTTPS cert issued ${nbf.slice(0, 10)}` : ""}\nSigns: ${next.why.join("; ")}` }]);
    } else await lkQuiet(env, d, rec, v, next);
  } else if (prev && prev.c && prev.c !== "suspicious" && cls.c === "suspicious") {
    await alertChats(env, d, rec, [{ type: "lookalike", head: "Lookalike domain turned suspicious", detail: `${v} was ${LK_LABEL[prev.c] || prev.c}${prev.since ? ` since ${new Date(prev.since).toISOString().slice(0, 10)}` : ""}; now:\n${next.why.join("; ")}` }]);
  }
  return next;
}
// ---------- lookalike batch ----------
// The lookalike step of a run has ~10-15 subrequests left after the probes and the full snapshot, so page checks get
// their own runs instead of only leftovers: (1) a domain with a newly found lookalike waiting for its first check
// (KV lk:due) is served first, on the next run; (2) every LK_RECHECK_EVERY-th turn of a domain in the lookalike
// rotation re-checks its known lookalikes (oldest first) instead of a DNS batch; (3) any budget left after a DNS
// batch is used for checks too. The DNS batch index counts only batch turns, so no batch is ever skipped.
const LK_RECHECK_EVERY = 3;
function lkCost(rec) { return 6 + 2 * ((rec && rec.chats && rec.chats.length) || 1); } // up to 5 fetches, a cert lookup, a message (+ hook) per chat
async function lookalikeChecks(env, d, rec, lk, left, max = LK_CHECKS) {
  lk.cls = lk.cls || {};
  const rank = v => (lk.cls[v] && lk.cls[v].c === "new" ? 0 : lk.cls[v] ? 2 : 1);
  const order = Object.keys(lk.known || {}).sort((a, c) => rank(a) - rank(c) || ((lk.cls[a] && lk.cls[a].at) || 0) - ((lk.cls[c] && lk.cls[c].at) || 0) || (a < c ? -1 : 1));
  const checked = []; let n = 0;
  for (const v of order) {
    if (rank(v) !== 0 && n >= max) break; if (left() < lkCost(rec)) break;
    const r = await lkCheck(env, d, rec, v, lk.cls[v], left); if (!r) break;
    lk.cls[v] = r; n++; checked.push(v + ":" + r.c);
  }
  for (const v of Object.keys(lk.cls)) if (!lk.known[v]) delete lk.cls[v];
  return checked;
}
const lkHasNew = lk => Object.values((lk && lk.cls) || {}).some(x => x && x.c === "new");
async function lkDue(env, d, add) {
  const due = await getJ(env, "lk:due", []); const has = due.includes(d);
  if (add && !has) await putJ(env, "lk:due", [...due, d]); else if (!add && has) await putJ(env, "lk:due", due.filter(x => x !== d));
}
// k: how many times this domain has had the lookalike step (floor(slot / number of watched domains))
async function lookalikeBatch(env, d, rec, k, left = () => 99, mode = "auto") {
  const vars = lookalikes(apex(d)); if (!vars.length) return;
  const lk = await getJ(env, "lk:" + d, { known: {}, passes: 0, seen: [] }); lk.seen = lk.seen || []; lk.cls = lk.cls || {};
  if (mode === "due" || (mode === "auto" && k % LK_RECHECK_EVERY === LK_RECHECK_EVERY - 1 && Object.keys(lk.known).length)) {
    const checked = await lookalikeChecks(env, d, rec, lk, left, mode === "due" ? 0 : LK_CHECKS);
    if (checked.length) await putJ(env, "lk:" + d, lk);
    if (mode === "due" && !lkHasNew(lk)) await lkDue(env, d, false);
    return { mode: mode === "due" ? "new-check" : "recheck", pages: checked.join(" ") };
  }
  const nb = Math.ceil(vars.length / LK_BATCH); const m = k - Math.floor((k + 1) / LK_RECHECK_EVERY); const b = m % nb;
  const batch = vars.slice(b * LK_BATCH, (b + 1) * LK_BATCH);
  const res = await Promise.all(batch.map(async v => [v, await domainExists(v)]));
  const fresh = res.filter(([v, e]) => e === true && !lk.known[v]).map(([v]) => v);
  let changed = false;
  for (const v of fresh) { lk.known[v] = Date.now(); changed = true; if (lk.passes >= 1) lk.cls[v] = { c: "new", at: 0 }; }
  if (lk.passes < 1) { if (!lk.seen.includes(b)) { lk.seen.push(b); changed = true; } if (lk.seen.length >= nb) { lk.passes = 1; changed = true; } }
  const checked = await lookalikeChecks(env, d, rec, lk, left); if (checked.length) changed = true;
  if (changed) await putJ(env, "lk:" + d, lk);
  if (lkHasNew(lk)) await lkDue(env, d, true); // no budget left this run: the next run checks it first
  return { batch: b + 1 + "/" + nb, checked: res.map(([v, e]) => v + ":" + e).join(" "), fresh, pages: checked.join(" ") };
}
