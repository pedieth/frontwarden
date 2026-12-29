#!/usr/bin/env python3
"""Apply audit fixes F1-F9 (+monitor alert dedup / 429 retry / constant-time webhook check)
to the LIVE worker sources. Every anchor must match exactly the expected number of times,
otherwise the script aborts (live code drifted -> re-review before deploying).

usage: apply_fixes.py <pristine_dir> <out_dir>
  <pristine_dir>/{frontwarden,frontwarden-monitor}/worker.js  (as pulled from Cloudflare when the Workers were
  still named unhijack / unhijack-monitor; renamed 2026-12-24)
"""
import json, re, sys, pathlib

src_dir, out_dir = map(pathlib.Path, sys.argv[1:3])


def rep(s, old, new, count=1, label=""):
    n = s.count(old)
    if n != count:
        sys.exit(f"ANCHOR MISMATCH [{label}]: expected {count}, found {n}: {old[:90]!r}")
    return s.replace(old, new)


# ---------------------------------------------------------------- shared lib
STRIP_FN = r'''// F2: drop HTML comments (incl. IE conditional comments) before looking for <script> tags.
// Comment markers inside <script>/<style> raw text are NOT comments (HTML tokenizer rules),
// so they are skipped; otherwise '<!--' inside a JS string could hide a later real script tag.
const JS_TYPES = new Set(["text/javascript", "application/javascript", "module", "application/ecmascript", "text/ecmascript", "application/x-javascript", "text/jscript"]);
function stripHtmlComments(html) {
  html = String(html || ""); const low = html.toLowerCase(), L = html.length;
  let out = "", i = 0, nc = -2, ns = -2, nt = -2;
  const nxt = (cur, pat) => (cur !== -1 && cur < i ? low.indexOf(pat, i) : cur);
  while (i < L) {
    nc = nxt(nc, "<!--"); ns = nxt(ns, "<script"); nt = nxt(nt, "<style");
    const c = [nc, ns, nt].filter(x => x >= 0); if (!c.length) { out += html.slice(i); break; }
    const n = Math.min(...c);
    if (n === nc) {
      out += html.slice(i, n);
      if (html.startsWith("<!-->", n)) i = n + 5; else if (html.startsWith("<!--->", n)) i = n + 6;
      else { const e = html.indexOf("-->", n + 4); i = e < 0 ? L : e + 3; }
      continue;
    }
    const close = n === ns ? "</script" : "</style"; const e = low.indexOf(close, n + 1);
    if (e < 0) { out += html.slice(i); break; }
    out += html.slice(i, e + close.length); i = e + close.length;
  }
  // downlevel-revealed conditional comments (<![if !IE]>...<![endif]>) render in modern browsers: keep content
  return out.replace(/<!\[if[^\]]*\]>|<!\[endif\]>/gi, "");
}
function scriptSrcs(html, baseUrl) {
  html = stripHtmlComments(html);
  const out = [];'''

def shared(s, who):
    s = rep(s, "function scriptSrcs(html, baseUrl) {\n  const out = [];", STRIP_FN, 1, who + ":scriptSrcs")
    s = rep(s,
        "    if (!src) continue;\n    let u; try { u = new URL(src.replace(/&amp;/g, \"&\"), baseUrl); } catch { continue; }",
        "    if (!src) continue;\n"
        "    const ty = ((attrs.match(/\\btype\\s*=\\s*[\"']?([^\"'\\s>]+)/i) || [])[1] || \"\").toLowerCase();\n"
        "    if (ty && !JS_TYPES.has(ty)) continue; // ld+json, templates, importmap: not executed as script\n"
        "    if (/\\bnomodule\\b/i.test(attrs)) continue; // skipped by every module-capable browser\n"
        "    let u; try { u = new URL(src.replace(/&amp;/g, \"&\"), baseUrl); } catch { continue; }",
        1, who + ":scriptSrcs-type")
    # F1 root cause: Workers' fetch to a host that doesn't resolve/connect returns a Cloudflare-generated error
    # (HTTP 530 "error code: 1016", 52x) instead of throwing, so a nonexistent site counted as "homepage fetched".
    s = rep(s, "    if (challenged) { lastErr = `bot protection challenge on ${host} (HTTP ${r.status})`; continue; }\n",
               "    if (challenged) { lastErr = `bot protection challenge on ${host} (HTTP ${r.status})`; continue; }\n"
               "    if ((r.status >= 520 && r.status <= 530) || /^\\s*error code: 1\\d{3}\\s*$/.test(html.slice(0, 64))) { lastErr = `${host} unreachable (HTTP ${r.status}${/error code: (\\d+)/.test(html.slice(0, 64)) ? \", Cloudflare error \" + html.match(/error code: (\\d+)/)[1] : \"\"})`; continue; }\n",
               1, who + ":fetchHome-cf-errors")
    s = rep(s, "function inlineScripts(html) { return [...html.matchAll(",
               "function inlineScripts(html) { return [...stripHtmlComments(html).matchAll(", 1, who + ":inline")
    # MetaMask list: in-isolate cache (the list is several MB; fetching+parsing it per status call was the main CPU cost)
    s = rep(s,
        "async function checkMM(d, ctx) {\n  try {\n"
        "    const j = await retry(async () => { const f = await tfetch(\"https://raw.githubusercontent.com/MetaMask/eth-phishing-detect/main/src/config.json\", {}, 12000); return f.ok ? f.json() : null; }, 2, 500);\n"
        "    if (!j) return { error: true };\n"
        "    const bl = new Set(j.blacklist || []), wl = new Set(j.whitelist || []);\n",
        "let MM_CACHE = null; const MM_TTL = 10 * 60 * 1000, MM_STALE_MAX = 60 * 60 * 1000;\n"
        "async function checkMM(d, ctx) {\n  try {\n"
        "    let lists = MM_CACHE && Date.now() - MM_CACHE.at < MM_TTL ? MM_CACHE : null;\n"
        "    if (!lists) {\n"
        "      const j = await retry(async () => { const f = await tfetch(\"https://raw.githubusercontent.com/MetaMask/eth-phishing-detect/main/src/config.json\", {}, 12000); return f.ok ? f.json() : null; }, 2, 500);\n"
        "      if (j) lists = MM_CACHE = { at: Date.now(), bl: new Set(j.blacklist || []), wl: new Set(j.whitelist || []) };\n"
        "      else if (MM_CACHE && Date.now() - MM_CACHE.at < MM_STALE_MAX) lists = MM_CACHE;\n"
        "      else return { error: true };\n"
        "    }\n"
        "    const bl = lists.bl, wl = lists.wl;\n",
        1, who + ":checkMM")
    s = rep(s, "    const names = [d, apex(d), \"www.\" + apex(d)];",
               "    const names = [...new Set([d, apex(d), \"www.\" + apex(d)])];", 1, who + ":mm-names")
    s = rep(s, "`checked ${d}, ${site}, www.${site} against eth-phishing-detect config.json`",
               "`checked ${[...new Set([d, site, \"www.\" + site])].join(\", \")} against eth-phishing-detect config.json`", 1, who + ":mm-ev")
    return s


# ---------------------------------------------------------------- scanner
LIVE_STATUS = r'''async function isMonitored(env, d, site) {
  if (!env || !env.KV) return false;
  try { const doms = (await env.KV.get("doms", "json")) || []; return doms.includes(d) || doms.includes(site); } catch { return false; }
}
async function liveStatus(d, env) {
  const site = apex(d);
  const [res, home, mm] = await Promise.all([multiResolve(site, ["NS"]), fetchHome(d), checkMM(d)]);
  const nsSets = Object.values(res).map(r => r && r.NS && r.NS.data ? r.NS.data.map(x => x.toLowerCase().replace(/\.$/, "")).sort().join(",") : null).filter(Boolean);
  const ns = [...new Set(nsSets.join(",").split(",").filter(Boolean))].sort();
  const nsAgree = new Set(nsSets).size <= 1;
  let tpHosts = [], drainer = [], web = home.ok, bundles = { total: 0, ok: 0, failed: [] };
  if (home.ok) {
    const list = scriptSrcs(home.html, home.url);
    tpHosts = [...new Set(list.filter(s => !isFirstParty(s.host, site)).map(s => s.host))].sort();
    const got = await fetchScripts(list.filter(s => s.host !== "challenges.cloudflare.com"), site, 6, false);
    bundles = { total: got.length, ok: got.filter(g => !g.error).length, failed: got.filter(g => g.error).map(g => g.url) };
    const texts = [[inlineScripts(home.html), "inline"], ...got.filter(g => g.text).map(g => [g.text, g.url])];
    for (const [t, w] of texts) for (const f of scanJS(t, w, site)) if (f.level === "strong") drainer.push(f.detail);
  }
  // F1: content checks pass only on a real (non-error) homepage with every picked bundle fetched
  const contentScanned = web && home.status < 400 && bundles.ok === bundles.total;
  const now = { ns, tpHosts };
  const key = "tb:base:" + site;
  let base = env.KV ? await env.KV.get(key, "json") : null;
  let fresh = false;
  // F3: baselines only for monitored domains, only from a complete + clean snapshot, never replaced here
  const completeSnap = ns.length && nsAgree && contentScanned && !mm.error && !drainer.length && !mm.listed;
  if (!base && completeSnap && env.KV && await isMonitored(env, d, site)) { base = { ...now, at: new Date().toISOString() }; fresh = true; await env.KV.put(key, JSON.stringify(base)); }
  const changes = [];
  if (base && ns.length && base.ns.join(",") !== ns.join(",")) changes.push(`Nameservers changed: ${base.ns.join(", ")} → ${ns.join(", ")}`);
  if (base && web) { const added = tpHosts.filter(h => !(base.tpHosts || []).includes(h)); if (added.length) changes.push(`New third-party script source: ${added.join(", ")}`); }
  if (!nsAgree) changes.push("DNS resolvers disagree on nameservers");
  const drainerOk = !web ? null : drainer.length ? false : contentScanned ? true : null;
  const checks = [
    { t: "Nameservers stable", ok: ns.length ? !changes.some(c => c.startsWith("Nameservers")) && nsAgree : null, d: ns.join(", ") || "no answer" },
    { t: "No new script sources", ok: web ? !changes.some(c => c.startsWith("New third-party")) : null, d: web ? (tpHosts.length ? tpHosts.join(", ") : "first-party scripts only") : (home.error || "site unreachable") },
    { t: "No drainer code", ok: drainerOk, d: drainer.length ? drainer.slice(0, 2).join("; ") : !web ? "not scanned" : home.status >= 400 ? `homepage returned HTTP ${home.status}` : contentScanned ? `homepage and ${bundles.total} script bundle${bundles.total === 1 ? "" : "s"} scanned` : `incomplete: ${bundles.ok}/${bundles.total} script bundles fetched (couldn't fetch ${bundles.failed.slice(0, 2).join(", ")})` },
    { t: "Not on wallet blocklist", ok: mm.error ? null : !mm.listed, d: mm.error ? "list unavailable" : (mm.listed ? "listed on MetaMask phishing list" : "MetaMask list clear") },
  ];
  // F1: fail closed. "secure" only when every check positively passed.
  let status;
  if (drainer.length || mm.listed) status = "bad";
  else if (changes.length) status = "warn";
  else if (!ns.length && !web && (await domainExists(site)) === false) status = "down";
  else if (checks.every(c => c.ok === true)) status = "ok";
  else status = "unv";
  const at = new Date();
  return { domain: d, site, status, label: TB_LABEL[status], changes, checks, baselineAt: base ? base.at : null, baselineNew: fresh, monitoredBaseline: !!base, at: at.toISOString(), atMs: at.getTime() };
}
'''

PAGE_FIXES = [
    # F4: second sort threw away fail-first ordering
    ("  risks.sort(function(a,b){return b.risk-a.risk});\n", "", 1, "F4"),
    # F5 + timeout
    ('function get(dom,p,fresh){return fetch("/api/scan?domain="+encodeURIComponent(dom)+"&part="+p+(fresh?"&fresh=1":"")).then(function(r){return r.json()})}',
     'var SCAN_TIMEOUT=45000;\n'
     'function norm(p,j){if(j&&Array.isArray(j.checks))return j;return{checks:[{id:p,title:"Scan group "+p,weight:0,state:"unverified",detail:(j&&j.error)?String(j.error):"Source temporarily unreachable. Retrying.",risk:0}],meta:{},retry:true,domain:j&&j.domain}}\n'
     'function tget(u){var c=typeof AbortController=="function"?new AbortController():null,t=c?setTimeout(function(){c.abort()},SCAN_TIMEOUT):0;return fetch(u,c?{signal:c.signal}:undefined).then(function(r){return r.json()}).finally(function(){if(t)clearTimeout(t)})}\n'
     'function get(dom,p,fresh){return tget("/api/scan?domain="+encodeURIComponent(dom)+"&part="+p+(fresh?"&fresh=1":"")).then(function(j){return p=="reg"&&j&&j.error&&!j.checks?j:norm(p,j)})}',
     1, "F5"),
    # F5b: run guard
    ('async function run(dom){\n  var b=document.getElementById("b");b.disabled=true;state={};',
     'var RUN=0;\nasync function run(dom){\n  var my=++RUN;function cur(){return my===RUN}\n  var b=document.getElementById("b");b.disabled=true;state={};', 1, "F5b-1"),
    ('var first=await get(dom,"reg");if(first.error&&!first.checks)',
     'var first=await get(dom,"reg");if(!cur())return;if(first.error&&!first.checks)', 1, "F5b-2"),
    ('return get(dom,p).then(function(j){state[p]=j;render(dom)}).catch(function(){state[p]=',
     'return get(dom,p).then(function(j){if(!cur())return;state[p]=j;render(dom)}).catch(function(){if(!cur())return;state[p]=', 1, "F5b-3"),
    ('    var again=PARTS.filter(', '    if(!cur())return;\n    var again=PARTS.filter(', 1, "F5b-4"),
    ('return get(dom,p,1).then(function(j){state[p]=j}).catch(function(){})}))}\n    render(dom,true);',
     'return get(dom,p,1).then(function(j){if(cur())state[p]=j}).catch(function(){})}))}\n    if(!cur())return;\n    render(dom,true);', 1, "F5b-5"),
    ("}catch(e){out.innerHTML='<div class=\"err\">Scan failed to start.", "}catch(e){if(cur())out.innerHTML='<div class=\"err\">Scan failed to start.", 1, "F5b-6"),
    ('  finally{b.disabled=false}', '  finally{if(cur())b.disabled=false}', 1, "F5b-7"),
    # F7: IDN / punycode TLDs, ports, trailing dots
    ('.split("/")[0];if(!/^[a-z0-9.-]+\\.[a-z]{2,}(?![^])/.test(d))return;',
     '.split(/[/?#]/)[0].replace(/:\\d+$/,"").replace(/\\.$/,"");if(!/^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(d))return;', 1, "F7-badge"),
    ('.split("/")[0];if(/^[a-z0-9.-]+\\.[a-z]{2,}(?![^])/.test(d))location.href=',
     '.split(/[/?#]/)[0].replace(/:\\d+$/,"").replace(/\\.$/,"");if(/^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(d))location.href=', 1, "F7-incident"),
]

NOT_FOUND = r'''const CACHE = {
  html: "public, max-age=60, stale-while-revalidate=300",
  status: "public, max-age=30, s-maxage=60, stale-while-revalidate=30",
  badge: "public, max-age=60, stale-while-revalidate=60",
  report: "public, max-age=300",
};
const NOT_FOUND_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not found · Frontwarden</title><link rel="icon" href="/favicon.svg"><meta name="robots" content="noindex"><style>body{margin:0;background:#0b0f12;color:#e8eef3;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}.w{max-width:560px;margin:0 auto;padding:80px 18px;text-align:center}a{color:#9fd8ff}</style></head><body><div class="w"><h1>404</h1><p>This page doesn't exist.</p><p><a href="/">Run a free security scan</a> · <a href="/guide">Guide</a></p></div></body></html>`;
function notFound() { return new Response(NOT_FOUND_HTML, { status: 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" } }); }
// ===== unhijack scanner worker v2 entry ====='''


def scanner(s):
    s = shared(s, "scanner")
    a = s.index("async function liveStatus(d, env) {"); b = s.index("async function cachedStatus(d, env, ctx) {")
    s = s[:a] + LIVE_STATUS + s[b:]
    s = rep(s, 'const TB_LABEL = { ok: "secure", warn: "changed", bad: "at risk", unk: "checking" };',
               'const TB_LABEL = { ok: "secure", warn: "changed", bad: "at risk", unk: "checking", unv: "unverified", down: "unreachable" };', 1, "labels")
    s = rep(s, 'const TB_COLOR = { ok: "#1fae6b", warn: "#e0a100", bad: "#e5484d", unk: "#6b7785" };',
               'const TB_COLOR = { ok: "#1fae6b", warn: "#e0a100", bad: "#e5484d", unk: "#6b7785", unv: "#6b7785", down: "#6b7785" };', 1, "colors")
    s = rep(s, 'const head = { ok: "No signs of hijacking", warn: "Something changed. Verify before connecting", bad: "Do not connect your wallet", unk: "Status unavailable right now" }[s.status];',
               'const head = { ok: "No signs of hijacking", warn: "Something changed. Verify before connecting", bad: "Do not connect your wallet", unk: "Status unavailable right now", unv: "Not every check could run. Verify before connecting", down: "Site unreachable: the domain does not resolve" }[s.status] || "Status unavailable right now";', 1, "verify-head")
    # cache non-definitive results briefly (abuse/perf) instead of not at all; definitive 5 min as before
    s = rep(s, '  if (s.status !== "unk") ctx.waitUntil(cache.put(key, new Response(JSON.stringify(s), { headers: { "cache-control": "max-age=300" } })));',
               '  if (s.status !== "unk") ctx.waitUntil(cache.put(key, new Response(JSON.stringify(s), { headers: { "cache-control": `max-age=${s.status === "unv" || s.status === "down" ? 60 : 300}` } })));', 1, "cachedStatus")
    # status semantics changed (F1/F2): new edge-cache namespaces so results computed by the old code are never served
    s = rep(s, 'const key = new Request(`https://cache.unhijack/tb1/${d}`);', 'const key = new Request(`https://cache.unhijack/tb2/${d}`);', 1, "status-cache-key")
    s = rep(s, 'const key = new Request(`https://cache.unhijack/v2/${part}/${d}`);', 'const key = new Request(`https://cache.unhijack/v3/${part}/${d}`);', 1, "scan-cache-key")
    # report page: F4 fail-first, F5 error parts
    s = rep(s, 'var risks=f.concat(w).sort(function(a,b){return(b.risk||0)-(a.risk||0)}).concat(u);',
               'var byRisk=function(a,b){return(b.risk||0)-(a.risk||0)};var risks=f.slice().sort(byRisk).concat(w.slice().sort(byRisk)).concat(u);', 1, "report-F4")
    s = rep(s, 'if(j.retry&&n<2)return new Promise(function(r){setTimeout(r,1500)}).then(function(){return get(p,n+1)});return j}).catch(function(){return{checks:[]}})}',
               'if(j.retry&&n<2)return new Promise(function(r){setTimeout(r,1500)}).then(function(){return get(p,n+1)});return Array.isArray(j.checks)?j:bad(p,j.error)}).catch(function(){return bad(p)})}\n'
               'function bad(p,why){return{checks:[{id:p,title:"Scan group "+p,weight:0,state:"unverified",detail:String(why||"Source temporarily unreachable"),risk:0}]}}', 1, "report-F5")
    # homepage inline client (PAGE is a JSON string literal on one line)
    m = re.search(r'^const PAGE = (".*");$', s, re.M)
    if not m: sys.exit("PAGE literal not found")
    page = json.loads(m.group(1))
    for old, new, cnt, lab in PAGE_FIXES:
        page = rep(page, old, new, cnt, "PAGE:" + lab)
    s = s[:m.start(1)] + json.dumps(page, ensure_ascii=True) + s[m.end(1):]
    # F8 headers + F9 real 404s
    s = rep(s, "// ===== unhijack scanner worker v2 entry =====", NOT_FOUND, 1, "notfound")
    s = rep(s, 'return new Response(reportPage(d), { headers: { "content-type": "text/html; charset=utf-8" } });',
               'return new Response(reportPage(d), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": CACHE.report } });', 1, "report-cache")
    s = rep(s, 'if (bm[1] === "badge") return new Response(badgeSVG(st.status), { headers: { "content-type": "image/svg+xml", "cache-control": "max-age=300", "access-control-allow-origin": "*" } });\n'
               '        if (bm[1] === "api/status") return new Response(JSON.stringify(st), { headers: hdr });\n'
               '        return new Response(verifyPage(st, url.origin), { headers: { "content-type": "text/html; charset=utf-8" } });',
               'if (bm[1] === "badge") return new Response(badgeSVG(st.status), { headers: { "content-type": "image/svg+xml", "cache-control": CACHE.badge, "access-control-allow-origin": "*" } });\n'
               '        if (bm[1] === "api/status") return new Response(JSON.stringify(st), { headers: { ...hdr, "cache-control": CACHE.status } });\n'
               '        return new Response(verifyPage(st, url.origin), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": CACHE.status } });', 1, "status-cache")
    s = rep(s, 'if (url.pathname === "/guide" || url.pathname === "/guide/") return new Response(GUIDE, { headers: { "content-type": "text/html; charset=utf-8" } });',
               'if (url.pathname === "/guide" || url.pathname === "/guide/") return new Response(GUIDE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": CACHE.html } });', 1, "guide-cache")
    s = rep(s, '    return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8" } });\n  }\n};',
               '    if (url.pathname === "/" || url.pathname === "/index.html") return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": CACHE.html } });\n'
               '    return notFound();\n  }\n};', 1, "F9")
    return s


# ---------------------------------------------------------------- monitor
def monitor(s):
    s = shared(s, "monitor")
    # Telegram: one bounded retry on 429 retry_after
    s = rep(s, '  const r = await tfetch(`https://api.telegram.org/bot${env.TG_TOKEN}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, 10000);\n  return r.json().catch(() => ({ ok: false }));',
               '  for (let i = 0; i < 2; i++) {\n'
               '    const r = await tfetch(`https://api.telegram.org/bot${env.TG_TOKEN}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, 10000);\n'
               '    const j = await r.json().catch(() => ({ ok: false }));\n'
               '    const ra = j && j.parameters && j.parameters.retry_after;\n'
               '    if (r.status === 429 && i === 0 && ra != null && ra <= 10) { await sleep(ra * 1000); continue; }\n'
               '    return j;\n  }\n  return { ok: false, description: "rate limited" };', 1, "tg-429")
    # alert dedup: same alert (domain+type+detail) at most once per 24 h, even if the source flaps
    s = rep(s, 'async function alertChats(env, d, rec, alerts) {\n',
               '// Only flap-prone alert types are deduped. Critical types (ns, ds, regStatus, registrar, issuer, tpHash, drainer)\n'
               '// already fire only on a real snapshot change and must always be delivered (a re-hijack after a restore must alert).\n'
               'const ALERT_DEDUP_TTL = { nsDisagree: 86400, asnOutlier: 86400, lookalike: 86400, tpHost: 6 * 3600 };\n'
               'async function alertKey(d, a) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(a.type + "\\n" + a.detail)); return "alerted:" + d + ":" + a.type + ":" + [...new Uint8Array(h)].slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join(""); }\n'
               'async function alertChats(env, d, rec, alerts) {\n'
               '  const todo = []; for (const a of alerts) { const ttl = ALERT_DEDUP_TTL[a.type]; if (!ttl) { todo.push([a, null, 0]); continue; } const k = await alertKey(d, a); if (await env.KV.get(k)) { console.log("alert dedup skip", d, a.type); continue; } todo.push([a, k, ttl]); }\n'
               '  if (!todo.length) return;\n'
               '  for (const [, k, ttl] of todo) if (k) await env.KV.put(k, "1", { expirationTtl: ttl });\n'
               '  alerts = todo.map(([a]) => a);\n', 1, "dedup")
    # constant-time webhook secret comparison
    s = rep(s, 'if (!env.WEBHOOK_SECRET || req.headers.get("x-telegram-bot-api-secret-token") !== (await tgSecret2(env))) return new Response("forbidden", { status: 403 });',
               'if (!env.WEBHOOK_SECRET || !safeEq(req.headers.get("x-telegram-bot-api-secret-token") || "", await tgSecret2(env))) return new Response("forbidden", { status: 403 });', 1, "safeEq")
    s = rep(s, '// webhook secret for /tg2',
               'function safeEq(a, b) {\n'
               '  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);\n'
               '  if (x.length !== y.length) return false;\n'
               '  if (crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(x, y);\n'
               '  let r = 0; for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i]; return r === 0;\n'
               '}\n// webhook secret for /tg2', 1, "safeEq-fn")
    s = rep(s, 'domains: (await domList(env)).length }), { headers: cors });',
               'domains: (await domList(env)).length }), { headers: { ...cors, "cache-control": "public, max-age=30" } });', 1, "health-cache")
    return s



# ---------------------------------------------------------------- registrar breach flag (2026-12-24)
# Data + matcher live in patches/registrar_breaches.js and are injected into both workers.
BREACH_JS = (pathlib.Path(__file__).resolve().parent / "registrar_breaches.js").read_text()
INC_ANCHOR = "// ---------- incidents (verified, with sources) ----------"


def breach_common(s, who):
    return rep(s, INC_ANCHOR, BREACH_JS + INC_ANCHOR, 1, who + ":breach-data")


REG_LOOKUP = r"""// Registrar for the status API: one fast RDAP lookup (no retries, 4 s), cached 6 h. Advisory only:
// it never changes `status`. Unknown -> { checked: false }.
async function registrarLookup(d, env) {
  const root = regDomain(d), site = apex(d), tld = root.split(".").pop();
  if (root !== site) return { checked: false, reason: "shared suffix: the suffix operator holds the registration" };
  let ck = null, reg = null;
  try { if (typeof caches !== "undefined" && caches.default) { ck = new Request(`https://cache.unhijack/reg1/${root}`); const hit = await caches.default.match(ck); if (hit) reg = await hit.json(); } } catch { ck = null; }
  if (!reg) {
    try {
      let base = null; const c = env && env.KV ? await env.KV.get("iana-rdap", "json") : null;
      if (c && c.m) base = c.m[tld] || null;
      else { const r = await tfetch("https://data.iana.org/rdap/dns.json", {}, 4000); if (r.ok) { const j = await r.json(); for (const [t, u] of j.services || []) if (t.includes(tld)) base = u[0].replace(/\/?$/, "/"); } }
      if (!base) return { checked: false, reason: `no RDAP service for .${tld}` };
      const r = await tfetch(`${base}domain/${root}`, { headers: { accept: "application/rdap+json" }, redirect: "follow" }, 4000);
      if (!r.ok) return { checked: false, reason: `RDAP HTTP ${r.status}` };
      const j = await r.json(); reg = { registrar: null, ianaId: null };
      for (const e of j.entities || []) if ((e.roles || []).includes("registrar")) {
        const fn = (e.vcardArray?.[1] || []).find(x => x[0] === "fn"); reg.registrar = fn?.[3] || e.handle || null;
        reg.ianaId = (e.publicIds || []).find(p => /iana/i.test(p.type))?.identifier || null;
      }
      if (ck) { try { await caches.default.put(ck, new Response(JSON.stringify(reg), { headers: { "cache-control": "max-age=21600" } })); } catch {} }
    } catch { return { checked: false, reason: "RDAP unreachable" }; }
  }
  const b = registrarBreach(reg.registrar, reg.ianaId);
  return { checked: true, registrar: reg.registrar, iana_id: reg.ianaId, flagged: !!b, breach: b ? { id: b.id, registrar: b.name, breached: b.breached, disclosed: b.disclosed, summary: b.summary, leaked: b.leaked, source: b.source, flagged_until: b.until, advice: b.advice } : null };
}
"""

BREACH_CHECK = r"""function breachCheck(info) {
  const b = registrarBreach(info.registrar, info.ianaId);
  const who = info.registrar || (info.ianaId ? "IANA " + info.ianaId : "");
  const ev = `registrar: ${info.registrar || "unknown"}${info.ianaId ? " (IANA " + info.ianaId + ")" : ""}\nsource: ${info.source || "registry lookup"}`;
  const list = "breaches on file: " + REGISTRAR_BREACHES.map(x => `${x.name} (disclosed ${x.disclosed})`).join(", ");
  if (!b) return who ? mk("registrar-breach", "Registrar breach history", 0, "pass", `${who} is not on our list of registrars with a recently disclosed breach.`, "", ev + "\n" + list)
    : mk("registrar-breach", "Registrar breach history", 0, "info", "The registry doesn't name the registrar, so it can't be matched against recent registrar breaches.", "Check your registrar's security notices, and keep 2FA and transfer lock on.", ev + "\n" + list);
  return mk("registrar-breach", "Your registrar had a recent breach", 10, "warn",
    `${b.summary} Exposed: ${b.leaked} This doesn't mean your domain was changed, but the account that controls it sits at this registrar.`,
    b.advice.map((x, i) => `${i + 1}. ${x}`).join(" "),
    `${ev}\nbreach: ${b.id}, disclosed ${b.disclosed}, flagged until ${b.until}\n${b.source}\n${list}`,
    { incident: { t: b.summary, u: b.source }, breach: { id: b.id, name: b.name, disclosed: b.disclosed, source: b.source, until: b.until } });
}
"""


def breach_scanner(s):
    s = breach_common(s, "scanner")
    s = rep(s, '  "reglock-offer": "If your registrar can\'t apply Registry Lock, a single registrar account compromise is enough to move your NS.",\n',
               '  "reglock-offer": "If your registrar can\'t apply Registry Lock, a single registrar account compromise is enough to move your NS.",\n'
               '  "registrar-breach": "After a registrar breach, attackers reuse leaked contact details, password hashes or API keys to phish or log in to customer accounts, then change nameservers or start a transfer.",\n', 1, "breach-attack")
    s = rep(s, ', sectxt: 8, ct: 5 };', ', sectxt: 8, ct: 5, "registrar-breach": 60 };', 1, "breach-risk")
    s = rep(s, "async function partReg(d, env) {", BREACH_CHECK + "async function partReg(d, env) {", 1, "breach-check-fn")
    s = rep(s, "  return { checks, meta: { root: info.root, registrar: info.registrar, registrarKey: ctx.registrarKey } };\n}",
               "  checks.push(breachCheck(info));\n"
               "  const rb = checks[checks.length - 1].breach || null;\n"
               "  return { checks, meta: { root: info.root, registrar: info.registrar, registrarKey: ctx.registrarKey, registrarBreach: rb } };\n}", 1, "breach-partreg")
    s = rep(s, "async function liveStatus(d, env) {", REG_LOOKUP + "async function liveStatus(d, env) {", 1, "breach-lookup-fn")
    s = rep(s, '  const [res, home, mm] = await Promise.all([multiResolve(site, ["NS"]), fetchHome(d), checkMM(d)]);',
               '  const [res, home, mm, rbreach] = await Promise.all([multiResolve(site, ["NS"]), fetchHome(d), checkMM(d), registrarLookup(d, env)]);', 1, "breach-lookup-call")
    s = rep(s, "baselineAt: base ? base.at : null, baselineNew: fresh,", "registrar_breach: rbreach, baselineAt: base ? base.at : null, baselineNew: fresh,", 1, "breach-status-field")
    # status JSON gained a field and the reg part gained a check: new edge-cache namespaces (DEPLOY_RULES 8)
    s = rep(s, "cache.unhijack/tb2/${d}", "cache.unhijack/tb3/${d}", 1, "breach-tb3")
    s = rep(s, "cache.unhijack/v3/${part}/${d}", "cache.unhijack/v4/${part}/${d}", 1, "breach-v4")
    s = rep(s, '<img src="/badge/${tbEsc(s.domain)}.svg" alt="" height="22">${ch}',
               '<img src="/badge/${tbEsc(s.domain)}.svg" alt="" height="22">${ch}'
               '${s.registrar_breach && s.registrar_breach.flagged ? `<div class="m" style="margin-top:10px">Registrar notice: ${tbEsc(s.registrar_breach.breach.summary)} No sign this site was changed because of it. <a href="${tbEsc(s.registrar_breach.breach.source)}" target="_blank" rel="noopener">Source</a></div>` : ""}', 1, "breach-verify")
    return s


def breach_monitor(s):
    s = breach_common(s, "monitor")
    s = rep(s, "s.reg = { status: (reg.status || []).slice().sort(), registrar: reg.registrar || null, expiry: reg.expiry || null };",
               "s.reg = { status: (reg.status || []).slice().sort(), registrar: reg.registrar || null, ianaId: reg.ianaId || null, expiry: reg.expiry || null };", 1, "breach-snap")
    s = rep(s, "  const [why, todo] = WHY[a.type];\n  return `⚠ <b>${esc(a.head)} on ${esc(d)}</b>\\n<code>${esc(a.detail).slice(0, 900)}</code>\\n\\n<b>Why it matters:</b> ${esc(why)}\\n<b>Do now:</b> ${esc(todo)}`;",
               "  const [why, todo] = a.why ? [a.why, a.todo] : WHY[a.type];\n  return `⚠ <b>${esc(a.head)} on ${esc(d)}</b>\\n<code>${esc(a.detail).slice(0, 900)}</code>\\n\\n<b>Why it matters:</b> ${esc(why)}\\n<b>Do now:</b> ${esc(todo)}${a.source ? `\\n<b>Source:</b> ${esc(a.source)}` : \"\"}`;", 1, "breach-alerttext")
    s = rep(s, "const ttl = ALERT_DEDUP_TTL[a.type]; if (!ttl) { todo.push([a, null, 0]); continue; } const k = await alertKey(d, a);",
               "const ttl = a.ttl || ALERT_DEDUP_TTL[a.type]; if (!ttl) { todo.push([a, null, 0]); continue; } const k = a.dedupKey || await alertKey(d, a);", 1, "breach-dedup")
    s = rep(s, '  else L.push("Registry: not available for this domain");\n',
               '  else L.push("Registry: not available for this domain");\n'
               '  { const rb = s.ok.reg && s.reg ? registrarBreach(s.reg.registrar, s.reg.ianaId) : null;\n'
               '    if (rb) L.push(`⚠ Registrar notice: ${esc(rb.name)} disclosed a breach on ${rb.disclosed}. Rotate the registrar password and 2FA, confirm transfer lock, check NS/DS. ${esc(rb.source)}`); }\n', 1, "breach-summary")
    s = rep(s, "// ---------- cron ----------\n",
               "// ---------- registrar breach: one alert per domain per breach ----------\n"
               "function breachAlertFor(d, snap, now = Date.now()) {\n"
               "  if (!snap || !snap.ok || !snap.ok.reg || !snap.reg) return null;\n"
               "  const b = registrarBreach(snap.reg.registrar, snap.reg.ianaId, now); if (!b) return null;\n"
               "  const ttl = Math.max(86400, Math.ceil((Date.parse(b.until + \"T00:00:00Z\") + 30 * 864e5 - now) / 1000));\n"
               "  return { type: \"registrarBreach\", head: `Your registrar (${b.name}) disclosed a breach`, detail: `${snap.reg.registrar || b.name}${snap.reg.ianaId ? \" (IANA \" + snap.reg.ianaId + \")\" : \"\"} · disclosed ${b.disclosed}`,\n"
               "    why: `${b.summary} Exposed: ${b.leaked} Nothing on ${d} looks changed because of it, but the account that controls this domain sits there.`,\n"
               "    todo: \"\\n• \" + b.advice.join(\"\\n• \"), source: b.source, dedupKey: `alerted:${d}:registrarBreach:${b.id}`, ttl };\n"
               "}\n"
               "// ---------- cron ----------\n", 1, "breach-alert-fn")
    s = rep(s, "  if (alerts.length) await alertChats(env, d, rec, alerts);\n",
               "  { const ba = breachAlertFor(d, merged); if (ba) alerts.push(ba); } // deduped by its own key: sent once per domain per breach\n"
               "  if (alerts.length) await alertChats(env, d, rec, alerts);\n", 1, "breach-cron")
    s = rep(s, '  registrar: ["The domain\'s registrar changed: the domain was transferred.",',
               '  registrarBreach: ["Your registrar disclosed a security breach.", "Rotate the registrar password and 2FA, confirm transfer lock, and check your NS and DS records."],\n'
               '  registrar: ["The domain\'s registrar changed: the domain was transferred.",', 1, "breach-why")
    return s



# ---------------------------------------------------------------- rename (2026-12-24): Workers unhijack -> frontwarden
# The site's "bot online" check now calls the renamed monitor. The old Workers stay up as thin proxies (legacy/).
def rename_scanner(s):
    return rep(s, 'fetch(\\"https://unhijack-monitor.pedieth.workers.dev/health\\")', 'fetch(\\"https://frontwarden-monitor.pedieth.workers.dev/health\\")', 1, "health-link")


WEBHOOK_ROUTE = r'''    // move @frontwarden_bot's webhook to THIS Worker's /tg2 (needed when the Worker is renamed or moved).
    // GET shows the current webhook, POST sets it. Gated by WEBHOOK_SECRET; the bot token is never echoed.
    if (url.pathname === "/admin/webhook" && env.WEBHOOK_SECRET && env.TG_TOKEN && safeEq(url.searchParams.get("k") || "", env.WEBHOOK_SECRET)) {
      const api = (m, body) => fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/${m}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined).then(r => r.json()).catch(e => ({ ok: false, description: String(e && e.message) }));
      const pub = (i) => (i && i.ok && i.result) ? { url: i.result.url || "", pending: i.result.pending_update_count || 0, last_error: i.result.last_error_message || null, allowed_updates: i.result.allowed_updates || null } : { error: (i && i.description) || "unavailable" };
      const before = await api("getWebhookInfo");
      if (req.method !== "POST") return new Response(JSON.stringify({ current: pub(before) }), { headers: cors });
      const body = { url: url.origin + "/tg2", secret_token: await tgSecret2(env), drop_pending_updates: false };
      if (before && before.result && Array.isArray(before.result.allowed_updates)) body.allowed_updates = before.result.allowed_updates;
      const set = await api("setWebhook", body);
      const after = await api("getWebhookInfo");
      return new Response(JSON.stringify({ set: !!(set && set.ok), error: set && set.ok ? null : (set && set.description) || "failed", before: pub(before), after: pub(after) }), { headers: cors });
    }
'''


def rename_monitor(s):
    return rep(s, '    if (url.pathname === "/admin/run" && env.WEBHOOK_SECRET', WEBHOOK_ROUTE + '    if (url.pathname === "/admin/run" && env.WEBHOOK_SECRET', 1, "admin-webhook")


# ---------------------------------------------------------------- owner chats + volatile tag scripts (2026-12-26)
# Owner chats (ADMIN_CHAT_ID plus the optional comma-separated OWNER_CHAT_IDS env var) may watch up to
# OWNER_MAX_PER_CHAT domains; every other chat keeps MAX_PER_CHAT. The cron is unchanged: one domain per 5-minute
# run (+ one lookalike batch), so a longer watch list only lengthens the rotation and never raises per-run
# subrequests or CPU.
# Tag-manager / analytics loaders (gtag.js, gtm.js, fbevents.js, ...) are generated per request, so their hash
# changes between fetches. A hash change on those is not alerted (it fired "script content changed" on every pass
# for galxe.com). Their content is still scanned for drainer code, and a new outside host still alerts.
OWNER_FN = r"""const MAX_PER_CHAT = 3, MAX_DOMAINS = 300, LK_BATCH = 10, SLOT_MS = 5 * 60 * 1000;
const OWNER_MAX_PER_CHAT = 50;
function ownerChats(env) { return new Set([env.ADMIN_CHAT_ID, ...String(env.OWNER_CHAT_IDS || "").split(",")].map(x => String(x ?? "").trim()).filter(Boolean)); }
function chatLimit(env, chat) { return ownerChats(env).has(String(chat)) ? OWNER_MAX_PER_CHAT : MAX_PER_CHAT; }
// third-party loaders whose body is generated per request (container config, timestamps): hash changes are noise
const VOLATILE_TP = [/^https:\/\/(www\.)?googletagmanager\.com\/(gtag\/js|gtm\.js)/i, /^https:\/\/(www\.|ssl\.)?google-analytics\.com\//i, /^https:\/\/connect\.facebook\.net\/[^/]+\/fbevents\.js/i, /^https:\/\/static\.hotjar\.com\/c\/hotjar-/i, /^https:\/\/(www\.)?clarity\.ms\/tag\//i, /^https:\/\/snap\.licdn\.com\/li\.lms-analytics\//i];
function volatileTp(u) { return VOLATILE_TP.some(re => re.test(u)); }"""

def owner_limit(s):
    s = rep(s, "const MAX_PER_CHAT = 3, MAX_DOMAINS = 300, LK_BATCH = 10, SLOT_MS = 5 * 60 * 1000;", OWNER_FN, 1, "owner-limit-const")
    s = rep(s, "    if (c.domains.length >= MAX_PER_CHAT) return `This chat already watches ${MAX_PER_CHAT} domains (${c.domains.map(esc).join(\", \")}). /unwatch one first.`;",
               "    { const lim = chatLimit(env, chat); if (c.domains.length >= lim) return `This chat already watches ${lim} domains (${c.domains.map(esc).join(\", \")}). /unwatch one first.`; }",
               1, "owner-limit-check")
    s = rep(s, "const changed = Object.entries(n.tp || {}).filter(([u, h]) => p.tp && p.tp[u] && p.tp[u] !== h && h).map(([u]) => u);",
               "const changed = Object.entries(n.tp || {}).filter(([u, h]) => p.tp && p.tp[u] && p.tp[u] !== h && h && !volatileTp(u)).map(([u]) => u);",
               1, "volatile-tp")
    return s


# ---------------------------------------------------------------- cadence (2026-12-26): every domain checked <= ~15 min
# With 40 watched domains, one snapshot per 5-minute run meant ~200 min between checks. The free plan allows 50
# subrequests per invocation and a full snapshot costs ~20, so the full snapshot stays one per run; patches/cadence.js
# adds a one-query DoH NS probe for ceil(n/3) domains per run (max 17) and escalates a probe mismatch to that run's
# full snapshot. Probes never alert; alerts still come only from diff() on a full snapshot.
CADENCE_JS = (pathlib.Path(__file__).resolve().parent / "cadence.js").read_text()
OLD_CRON_SHA = "ab79bd2f246b14edea7f20279210ad469ead7aa50acbbbe9b84808f44a21569b"

def cadence(s):
    import hashlib
    a = s.index("async function cron(env, when) {"); b = s.index("function strip(s)")
    old = s[a:b]
    if hashlib.sha256(old.encode()).hexdigest() != OLD_CRON_SHA or s.count("async function cron(env, when) {") != 1:
        sys.exit("ANCHOR MISMATCH [cadence]: cron() changed; re-review patches/cadence.js")
    return s[:a] + CADENCE_JS + s[b:]


# ---------------------------------------------------------------- third-party hash flapping (2026-12-26)
# magiceden.us/__ENV.js (a 215-byte next-runtime-env config) is served by several origin instances that write the
# same JSON with the keys in a different order, so its hash flipped between 3 values and fired "Third-party script
# content changed" on magiceden.io with no code change. Three fixes, no extra per-run fetches:
#  1. scripts under 4 KB shaped exactly `window.X = {JSON}` are hashed in a canonical form (JSON parsed, keys sorted);
#     anything else (any code at all) is hashed byte for byte as before.
#  2. the snapshot keeps the last 5 hashes per third-party URL (tpSeen[url]); tpHash fires only on a hash not in it.
#  3. a tpHash alert stores evidence in KV as ev:<domain>:<ts> (old/new hash, sizes, first 2 KB of the new body,
#     30-day TTL) and the alert text shows old -> new hash.
TP_CANON_FN = r"""async function sha256(buf) { const h = await crypto.subtle.digest("SHA-256", buf); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join(""); }
// small config scripts shaped `window.X = {JSON}` (e.g. next-runtime-env __ENV.js) come from several origin instances
// with the same keys in a different order: hash a canonical form (keys sorted) so key order alone is not a change.
// Only pure JSON qualifies (JSON.parse of everything after `=`), so a file with any code is hashed byte for byte.
const CANON_MAX = 4096;
function canonJson(v) { return Array.isArray(v) ? "[" + v.map(canonJson).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + canonJson(v[k])).join(",") + "}" : JSON.stringify(v); }
function canonScript(text, size) {
  if (!(size < CANON_MAX)) return null;
  const m = String(text).replace(/^\uFEFF/, "").match(/^\s*window\.([A-Za-z_$][\w$]*)\s*=\s*(\{[\s\S]*\})\s*;?\s*$/); if (!m) return null;
  let v; try { v = JSON.parse(m[2]); } catch { return null; }
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  return "window." + m[1] + "=" + canonJson(v) + ";";
}
async function scriptHash(buf, text) { const raw = await sha256(buf); const c = canonScript(text, buf.byteLength); return c ? { hash: await sha256(new TextEncoder().encode(c)), raw, canon: true } : { hash: raw, raw, canon: false }; }"""

TP_SEEN_FN = r"""const TP_SEEN_MAX = 5, EV_TTL = 30 * 86400;
// last TP_SEEN_MAX hashes per third-party URL (newest last); a legacy snapshot without tpSeen starts from its tp hash
function tpSeenNext(prev, cur) {
  const out = {}, ps = (prev && prev.tpSeen) || {};
  for (const [u, h] of Object.entries(cur.tp || {})) {
    if (!h || volatileTp(u)) continue;
    const was = Array.isArray(ps[u]) ? ps[u] : (prev && prev.tp && prev.tp[u] ? [prev.tp[u]] : []);
    out[u] = [...was.filter(x => x !== h), h].slice(-TP_SEEN_MAX);
  }
  return out;
}
function strip(s) {"""

TP_DIFF_OLD = '''    const changed = Object.entries(n.tp || {}).filter(([u, h]) => p.tp && p.tp[u] && p.tp[u] !== h && h && !volatileTp(u)).map(([u]) => u);
    if (changed.length) A("tpHash", "Third-party script content changed (same URL)", changed.slice(0, 3).join("\\n"));'''
TP_DIFF_NEW = '''    // alert only on a hash not among the last TP_SEEN_MAX seen for that URL (CDN instances can serve a few variants)
    const tev = n._tpEv || {};
    const changed = Object.entries(n.tp || {}).filter(([u, h]) => {
      if (!(p.tp && p.tp[u] && h && !volatileTp(u))) return false;
      const seen = p.tpSeen && Array.isArray(p.tpSeen[u]) ? p.tpSeen[u] : [p.tp[u]];
      if (seen.includes(h) || (tev[u] && tev[u].raw && seen.includes(tev[u].raw))) return false;
      // a pre-tpSeen snapshot stored the raw hash of a script now hashed canonically: re-baseline once, no alert
      if (!p.tpSeen && tev[u] && tev[u].raw) return false;
      return true;
    }).map(([u]) => u);
    if (changed.length) {
      const ev = changed.slice(0, 3).map(u => ({ url: u, old: p.tp[u], new: n.tp[u], oldSize: (p.tpSize && p.tpSize[u]) ?? null, newSize: (n.tpSize && n.tpSize[u]) ?? null, head: (tev[u] && tev[u].head) || "" }));
      const evKey = `ev:${n.d}:${n.at}`;
      out.push({ type: "tpHash", head: "Third-party script content changed (same URL)", detail: changed.slice(0, 3).join("\\n"), ev, evKey,
        hashes: ev.map(e => `${e.old.slice(0, 16)} \u2192 ${e.new.slice(0, 16)} (${e.oldSize ?? "?"} \u2192 ${e.newSize ?? "?"} B)`).join("\\n") + `\\nevidence: ${evKey}` });
    }'''


def tp_flap(s):
    s = rep(s, 'async function sha256(buf) { const h = await crypto.subtle.digest("SHA-256", buf); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join(""); }', TP_CANON_FN, 1, "tp-canon-fn")
    s = rep(s, "return { ...s, size: buf.byteLength, hash: (hashThirdParty || isFirstParty(s.host, siteApex)) ? await sha256(buf) : null, text,",
               "const hh = (hashThirdParty || isFirstParty(s.host, siteApex)) ? await scriptHash(buf, text) : null;\n"
               "    return { ...s, size: buf.byteLength, hash: hh ? hh.hash : null, rawHash: hh && hh.canon ? hh.raw : null, text,", 1, "tp-hash-call")
    s = rep(s, "s.tp = {}; let findings", "s.tp = {}; s.tpSize = {}; const tpEv = {}; Object.defineProperty(s, \"_tpEv\", { value: tpEv, enumerable: false }); let findings", 1, "tp-ev-init")
    s = rep(s, "if (!isFirstParty(x.host, site)) s.tp[x.url] = x.hash;",
               "if (!isFirstParty(x.host, site)) { s.tp[x.url] = x.hash; s.tpSize[x.url] = x.size; tpEv[x.url] = { raw: x.rawHash, head: x.text.slice(0, 2048) }; }", 1, "tp-ev-fill")
    s = rep(s, TP_DIFF_OLD, TP_DIFF_NEW, 1, "tp-seen-diff")
    s = rep(s, "  return `\u26a0 <b>${esc(a.head)} on ${esc(d)}</b>\\n<code>${esc(a.detail).slice(0, 900)}</code>\\n\\n<b>Why it matters:</b>",
               "  return `\u26a0 <b>${esc(a.head)} on ${esc(d)}</b>\\n<code>${esc(a.detail).slice(0, 900)}</code>${a.hashes ? `\\n<code>${esc(a.hashes).slice(0, 600)}</code>` : \"\"}\\n\\n<b>Why it matters:</b>", 1, "tp-alerttext")
    s = rep(s, "  if (merged.tpHosts && rec.snap?.tpHosts) merged.tpHosts = [...new Set(merged.tpHosts)].sort();\n",
               "  if (merged.tpHosts && rec.snap?.tpHosts) merged.tpHosts = [...new Set(merged.tpHosts)].sort();\n"
               "  if (!n.ok.web && rec.snap?.ok?.web) merged.tpSize = rec.snap.tpSize;\n"
               "  if (merged.ok.web) merged.tpSeen = tpSeenNext(rec.snap, merged);\n", 1, "tp-seen-merge")
    s = rep(s, "  { const ba = breachAlertFor(d, merged); if (ba) alerts.push(ba); } // deduped by its own key: sent once per domain per breach\n",
               "  { const ba = breachAlertFor(d, merged); if (ba) alerts.push(ba); } // deduped by its own key: sent once per domain per breach\n"
               "  for (const a of alerts) if (a.type === \"tpHash\" && a.ev) await env.KV.put(a.evKey, JSON.stringify({ d, at: n.at, scripts: a.ev }), { expirationTtl: EV_TTL }).catch(e => console.log(\"evidence put failed\", e && e.message));\n", 1, "tp-evidence")
    s = rep(s, "function strip(s) {", TP_SEEN_FN, 1, "tp-seen-fn")
    s = rep(s, "const { at, asnOf, resolverAsns, medium, ips, ips6, ...rest } = s;", "const { at, asnOf, resolverAsns, medium, ips, ips6, tpSize, ...rest } = s;", 1, "tp-strip")
    return s


# ---------------------------------------------------------------- quiet benign third-party changes (2026-12-29)
# 1. magiceden.us/__ENV.js (next-runtime-env, 215 B) fired "Third-party script content changed" again on 2026-12-29
#    because its NEXT_PUBLIC_COMMIT_SHA value changes on every deploy. patches/tp_data.js hashes pure-data config
#    scripts (only `window|self|globalThis.X = <JSON object/array>` statements, < 64 KB) by their shape: names, keys,
#    types, plus URL origins, wallet addresses and code-looking strings kept exactly. Any code at all is still hashed
#    byte for byte, so a config that turns into code alerts. The first run on a snapshot older than TP_CANON_V
#    re-baselines a pure-data script once (never a code script).
#    magiceden.us is NOT treated as first-party for magiceden.io: a sibling TLD can be owned by someone else or
#    expire and be re-registered, and a takeover of a script host the site already loads is exactly what tpHash and
#    tpHost exist to catch.
# 2. tpHost: a script host the domain loaded in the last TP_HOST_DAYS days (A/B tests, consent banners, geo variants)
#    does not alert again when it comes back. A host never seen before still alerts, and every fetched script is still
#    scanned for drainer code. NS, DS, registry, registrar, ASN and certificate checks are unchanged.
TP_DATA_JS = (pathlib.Path(__file__).resolve().parent / "tp_data.js").read_text()
TP_V1_CANON = TP_CANON_FN[TP_CANON_FN.index("// small config scripts"):TP_CANON_FN.index("async function scriptHash")]
TP_HOST_FN = r"""const TP_HOST_DAYS = 7, TP_HOST_MAX = 40;
const dayOf = t => Math.floor(t / 86400000);
// script hosts seen per domain: { host: last day seen } for the last TP_HOST_DAYS days (legacy snapshot: its tpHosts)
function tpHostSeenNext(prev, hosts, day) {
  const o = {}, ps = prev && prev.tpHostSeen && typeof prev.tpHostSeen === "object" ? prev.tpHostSeen : Object.fromEntries(((prev && prev.tpHosts) || []).map(h => [h, day]));
  for (const [h, d] of Object.entries(ps)) if (Number.isFinite(d) && day - d <= TP_HOST_DAYS) o[h] = d;
  for (const h of hosts || []) o[h] = day;
  return Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, TP_HOST_MAX).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
}
function tpHostRecent(p, h, day) { const d = p.tpHostSeen && p.tpHostSeen[h]; return Number.isFinite(d) && day - d <= TP_HOST_DAYS; }
function strip(s) {"""

def quiet(s):
    s = rep(s, TP_V1_CANON, TP_DATA_JS, 1, "tp-data-canon")
    s = rep(s, "      // a pre-tpSeen snapshot stored the raw hash of a script now hashed canonically: re-baseline once, no alert\n"
               "      if (!p.tpSeen && tev[u] && tev[u].raw) return false;\n",
               "      // a snapshot from before this canonical form (no tpSeen, or older TP_CANON_V) stored another hash of a\n"
               "      // script that is pure data now: re-baseline once, no alert. Code (no raw hash) is never re-baselined.\n"
               "      if ((!p.tpSeen || p.tpCanon !== TP_CANON_V) && tev[u] && tev[u].raw) return false;\n", 1, "tp-canon-rebase")
    s = rep(s, "    const newH = (n.tpHosts || []).filter(h => !(p.tpHosts || []).includes(h));",
               "    const newH = (n.tpHosts || []).filter(h => !(p.tpHosts || []).includes(h) && !tpHostRecent(p, h, dayOf(n.at)));", 1, "tp-host-recent")
    s = rep(s, "    s.tpHosts = [...new Set(list.filter(x => !isFirstParty(x.host, site)).map(x => x.host))].sort();\n",
               "    s.tpHosts = [...new Set(list.filter(x => !isFirstParty(x.host, site)).map(x => x.host))].sort(); s.tpCanon = TP_CANON_V;\n", 1, "tp-canon-tag")
    s = rep(s, "  if (merged.ok.web) merged.tpSeen = tpSeenNext(rec.snap, merged);\n",
               "  if (merged.ok.web) merged.tpSeen = tpSeenNext(rec.snap, merged);\n"
               "  // n.ok is shared with merged.ok (the loop above sets merged.ok.web = true on a failed fetch), so a fresh web\n"
               "  // read is told by n.tpHosts, which snapshot() sets only when the homepage loaded\n"
               "  if (!Array.isArray(n.tpHosts) && rec.snap?.ok?.web) { merged.tpCanon = rec.snap.tpCanon; merged.tpHostSeen = rec.snap.tpHostSeen; }\n"
               "  else if (Array.isArray(n.tpHosts)) merged.tpHostSeen = tpHostSeenNext(rec.snap, n.tpHosts, dayOf(n.at));\n", 1, "tp-merge")
    s = rep(s, "  if (!n.ok.web && rec.snap?.ok?.web) merged.tpSize = rec.snap.tpSize;\n",
               "  if (!Array.isArray(n.tpHosts) && rec.snap?.ok?.web) merged.tpSize = rec.snap.tpSize;\n", 1, "tp-size-keep")
    s = rep(s, "function strip(s) {", TP_HOST_FN, 1, "tp-host-fn")
    return s


# ---------------------------------------------------------------- lookalike classification (2026-12-29)
# froo.xyz (a lookalike of faroo.xyz) fired the full "New lookalike domain ... Report it to MetaMask, SEAL 911" alert
# on 2026-12-29 while it was only a spaceship.com "for sale" page. patches/lookalike_classify.js fetches each
# lookalike's homepage and classifies it: only suspicious ones (wallet-connect/drainer code, seed-phrase form,
# drainer-style redirect, MetaMask list, brand copy) get the full alert; parked / empty / unrelated / no-site ones get
# one silent line and are re-checked in rotation with the run's leftover subrequests, alarming if they turn
# suspicious. Lookalikes known before this change are classified silently the first time.
LK_JS = (pathlib.Path(__file__).resolve().parent / "lookalike_classify.js").read_text()
def lk_classify(s):
    a = s.index("// ---------- lookalike batch ----------\n"); b = s.index("// ---------- registrar breach: one alert per domain per breach")
    old = s[a:b]
    if "lookalikeBatch(env, d, rec, slot) {" not in old or "now exists${nbf" not in old: raise SystemExit("anchor lk-batch did not match")
    s = s[:a] + LK_JS + "\n" + s[b:]
    s = rep(s, "lkr = rec2 ? await lookalikeBatch(env, d2, rec2, Math.floor(slot / doms.length)) : null;",
               "lkr = rec2 ? await lookalikeBatch(env, d2, rec2, Math.floor(slot / doms.length), () => SUBREQ_CAP - 1 - used()) : null;", 1, "lk-budget")
    # a newly found lookalike waiting for its first page check is served first, on the next run (page checks cost
    # <= lkCost, less than LK_RESERVE, so they also run when a DNS batch would not fit)
    s = rep(s, "  if (used() + LK_RESERVE <= SUBREQ_CAP) { const rec2 = d2 === d ? rec",
               "  const lkd = (await getJ(env, \"lk:due\", [])).filter(x => doms.includes(x)); const recD = lkd.length ? await getJ(env, \"dom:\" + lkd[0]) : null;\n"
               "  if (lkd.length && !(recD && recD.chats && recD.chats.length)) await lkDue(env, lkd[0], false);\n"
               "  if (recD && recD.chats && recD.chats.length && SUBREQ_CAP - 1 - used() >= lkCost(recD)) lkr = await lookalikeBatch(env, lkd[0], recD, 0, () => SUBREQ_CAP - 1 - used(), \"due\");\n"
               "  else if (used() + LK_RESERVE <= SUBREQ_CAP) { const rec2 = d2 === d ? rec", 1, "lk-due")
    return s


out_dir.mkdir(parents=True, exist_ok=True)
for name, fn in (("frontwarden", lambda x: rename_scanner(breach_scanner(scanner(x)))), ("frontwarden-monitor", lambda x: lk_classify(quiet(tp_flap(cadence(owner_limit(rename_monitor(breach_monitor(monitor(x)))))))))):
    s = (src_dir / name / "worker.js").read_text()
    o = fn(s)
    (out_dir / name).mkdir(parents=True, exist_ok=True)
    (out_dir / name / "worker.js").write_text(o)
    print(f"patched {name}: {len(s)} -> {len(o)} bytes")
