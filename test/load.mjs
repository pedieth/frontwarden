// Loads the REAL worker source (src/<name>/worker.js, exactly what gets deployed) into Node:
// stubs the `cloudflare:sockets` import, and exposes module-internal functions for tests.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = process.env.FW_SRC_DIR || join(ROOT, "src");

const EXPOSE = {
  frontwarden: ["liveStatus", "cachedStatus", "scriptSrcs", "stripHtmlComments", "inlineScripts", "badgeSVG", "verifyPage", "reportPage", "checkMM", "PAGE", "GUIDE", "TB_LABEL", "registrarBreach", "breachCheck", "registrarLookup", "REGISTRAR_BREACHES"],
  "frontwarden-monitor": ["alertChats", "tg", "tgSecret2", "cron", "diff", "scriptSrcs", "stripHtmlComments", "checkMM", "registrarBreach", "breachAlertFor", "alertText", "summary", "lookalikeBatch", "classifyLookalike", "lookalikes"],
};

let n = 0;
export async function loadWorker(name) {
  let s = readFileSync(join(SRC_DIR, name, "worker.js"), "utf8");
  const imp = 'import { connect } from "cloudflare:sockets";';
  if (!s.includes(imp)) throw new Error("expected cloudflare:sockets import");
  s = s.replace(imp, 'const connect = () => { throw new Error("no TCP sockets in tests"); };');
  s += `\nexport const __t = { ${EXPOSE[name].map(k => `${k}: typeof ${k} === "undefined" ? undefined : ${k}`).join(", ")} };\n`;
  const dir = mkdtempSync(join(tmpdir(), "fw-"));
  const f = join(dir, `${name}-${++n}.mjs`);
  writeFileSync(f, s);
  return import(pathToFileURL(f).href);
}

// ---------- mocks ----------
export function memKV(init = {}) {
  const m = new Map(Object.entries(init).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
  const puts = [];
  return {
    m, puts,
    async get(k, type) { const v = m.get(k); if (v == null) return null; return type === "json" ? JSON.parse(v) : v; },
    async put(k, v, opts) { puts.push({ k, v, opts }); m.set(k, v); },
    async delete(k) { m.delete(k); },
  };
}
export function installCaches() {
  const store = new Map();
  globalThis.caches = { default: { async match(req) { const r = store.get(req.url); return r ? r.clone() : undefined; }, async put(req, res) { store.set(req.url, res.clone()); } } };
  return store;
}
export function ctx() { const p = []; return { waitUntil: (x) => p.push(Promise.resolve(x).catch(() => {})), passThroughOnException() {}, done: () => Promise.all(p) }; }

const json = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", ...headers } });

/**
 * Fake internet. opts:
 *  ns: { "<name>": ["ns1.x.", ...] }  NS answers (JSON DoH); missing name -> NXDOMAIN (Status 3)
 *  pages: { "https://host/path": htmlOrFn | {status, body} }  anything else -> network error
 *  mm: MetaMask config ({blacklist, whitelist}) or null for failure
 *  log: array receiving every requested URL
 */
export function fakeNet({ ns = {}, pages = {}, mm = { blacklist: [], whitelist: [] }, log = [], telegram } = {}) {
  return async function fetch(input, init = {}) {
    const url = typeof input === "string" ? input : input.url;
    log.push(url);
    const u = new URL(url);
    if (u.hostname === "cloudflare-dns.com" || u.hostname === "dns.google") {
      const name = (u.searchParams.get("name") || "").replace(/\.$/, ""); const type = u.searchParams.get("type");
      if (!(name in ns)) return json({ Status: 3, Answer: [] });
      if (type === "NS") return json({ Status: 0, Answer: ns[name].map(d => ({ name: name + ".", type: 2, TTL: 300, data: d })) });
      return json({ Status: 0, Answer: [] });
    }
    if (/quad9|adguard|opendns/.test(u.hostname)) return new Response("unavailable", { status: 503 });
    if (u.hostname === "raw.githubusercontent.com") return mm ? json(mm) : new Response("no", { status: 500 });
    if (u.hostname === "api.telegram.org") return telegram ? telegram(url, init) : json({ ok: true, result: {} });
    const p = pages[url];
    if (p === undefined) throw new TypeError("fetch failed: " + url);
    const v = typeof p === "function" ? await p(url, init) : p;
    if (v instanceof Response) return v;
    if (typeof v === "string") { const r = new Response(v, { status: 200, headers: { "content-type": "text/html" } }); Object.defineProperty(r, "url", { value: url }); return r; }
    const r = new Response(v.body ?? "", { status: v.status ?? 200, headers: v.headers || {} }); Object.defineProperty(r, "url", { value: url }); return r;
  };
}

export { ROOT, SRC_DIR };
