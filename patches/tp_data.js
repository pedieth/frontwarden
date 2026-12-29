// Pure-data config scripts (2026-12-29). A third-party script that is nothing but one or more assignments of JSON
// literals to window/self/globalThis properties (next-runtime-env `__ENV.js`, small build/runtime configs) cannot run
// code by itself. Its values change on every deploy (commit SHA, flags, fees), which fired "Third-party script content
// changed" on magiceden.io for a 215-byte __ENV.js on 2026-12-29. Such a file is hashed by its SHAPE: target names,
// keys (sorted), array lengths and value types. Values that can redirect or rob users stay in the hash exactly: the
// origin of every URL inside a string, EVM (0x...) and Solana (base58) addresses, and any string that looks like
// markup or code. Anything that is not pure JSON data (a function, a call, a second statement of any other kind, a
// comment) is hashed byte for byte as before, so a config that turns into code always alerts.
// TP_CANON_V tags snapshots whose stored hashes use this form; the first run on an older snapshot re-baselines a
// pure-data script once without alerting (code is never re-baselined).
const CANON_MAX = 65536, TP_CANON_V = 2, DATA_MAX_STMTS = 50;
const DATA_TARGET_DENY = /^(on|location$|document$|top$|parent$|opener$|frames$|self$|window$|globalThis$|name$|origin$|__proto__$|constructor$|prototype$)/;
const EVM_ADDR = /^0x[0-9a-fA-F]{40}$/, B58_ADDR = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/, HEXISH = /^[0-9a-fA-F]+$/;
const CODEISH = /[<>`]|\bjavascript:|\bdata:|\bvbscript:|\beval\b|\bfunction\b|=>|\bimport\b|\brequire\s*\(|\bfetch\s*\(/i;
// index just past the JSON object/array that starts at t[i], or -1 (strings and escapes are skipped)
function jsonEnd(t, i) {
  if (t[i] !== "{" && t[i] !== "[") return -1;
  let depth = 0, str = false;
  for (let j = i; j < t.length; j++) {
    const c = t[j];
    if (str) { if (c === "\\") j++; else if (c === '"') str = false; continue; }
    if (c === '"') str = true;
    else if (c === "{" || c === "[") depth++;
    else if ((c === "}" || c === "]") && --depth === 0) return j + 1;
  }
  return -1;
}
function strShape(v) {
  const s = v.trim();
  if (CODEISH.test(s)) return JSON.stringify(v);
  const origins = [...s.matchAll(/(?:^|[^A-Za-z0-9+.-])((?:https?|wss?):)?\/\/([^\s"'\/?#\\]+)/gi)].map(m => (m[1] || "").toLowerCase() + "//" + m[2].toLowerCase());
  if (origins.length) return "url:" + JSON.stringify(origins);
  if (EVM_ADDR.test(s) || (B58_ADDR.test(s) && !HEXISH.test(s))) return "addr:" + JSON.stringify(s);
  return "str";
}
function dataShape(v) {
  if (Array.isArray(v)) return "[" + v.map(dataShape).join(",") + "]";
  if (v && typeof v === "object") return "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + dataShape(v[k])).join(",") + "}";
  if (typeof v === "string") return strShape(v);
  return v === null ? "null" : typeof v;
}
function canonScript(text, size) {
  if (!(size < CANON_MAX)) return null;
  const t = String(text).replace(/^\uFEFF/, ""), out = []; let i = 0;
  const ws = () => { while (i < t.length && /\s/.test(t[i])) i++; };
  for (;;) {
    ws(); if (i >= t.length) break;
    const m = /^(window|self|globalThis)\.([A-Za-z_$][\w$]*)\s*=\s*/.exec(t.slice(i, i + 300));
    if (!m || DATA_TARGET_DENY.test(m[2]) || out.length >= DATA_MAX_STMTS) return null;
    i += m[0].length; const e = jsonEnd(t, i); if (e < 0) return null;
    let v; try { v = JSON.parse(t.slice(i, e)); } catch { return null; }
    out.push(m[1] + "." + m[2] + "=" + dataShape(v)); i = e; ws(); if (t[i] === ";") i++;
  }
  return out.length ? "fw-data-v" + TP_CANON_V + "\n" + out.join(";\n") : null;
}
