#!/usr/bin/env python3
"""Apply audit fixes F1-F9 (+monitor alert dedup / 429 retry / constant-time webhook check)
to the LIVE worker sources. Every anchor must match exactly the expected number of times,
otherwise the script aborts (live code drifted -> re-review before deploying).

usage: apply_fixes.py <pristine_dir> <out_dir>
  <pristine_dir>/{unhijack,unhijack-monitor}/worker.js  (as pulled from Cloudflare)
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


out_dir.mkdir(parents=True, exist_ok=True)
for name, fn in (("unhijack", scanner), ("unhijack-monitor", monitor)):
    s = (src_dir / name / "worker.js").read_text()
    o = fn(s)
    (out_dir / name).mkdir(parents=True, exist_ok=True)
    (out_dir / name / "worker.js").write_text(o)
    print(f"patched {name}: {len(s)} -> {len(o)} bytes")
