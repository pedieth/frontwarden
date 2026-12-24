// Regression tests for the browser code embedded in the worker (homepage scanner + printable report).
// The inline <script> blocks are extracted from the deployed PAGE / reportPage() and run in a vm with a tiny DOM stub.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { loadWorker } from "./load.mjs";

const W = await loadWorker("frontwarden");
const scripts = (html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const PAGE_SCRIPTS = scripts(W.__t.PAGE);
const SCANNER = PAGE_SCRIPTS.find(s => s.includes("function summarize("));
const BADGE = PAGE_SCRIPTS.find(s => s.includes('getElementById("bgo")'));
const INCIDENT = PAGE_SCRIPTS.find(s => s.includes('getElementById("igo")'));

function dom() {
  const els = {};
  const el = (id) => els[id] || (els[id] = { id, value: "", textContent: "", innerHTML: "", disabled: false, style: {}, dataset: {}, href: "", src: "", focus() {}, addEventListener() {}, setAttribute() {}, getAttribute() { return null; } });
  return { els, document: { getElementById: el, querySelectorAll: () => [], documentElement: el("html") } };
}
function sandbox(fetchImpl, extra = {}) {
  const { els, document } = dom();
  const location = { origin: "https://frontwarden.pages.dev", search: "", href: "" };
  const c = { document, location, history: { replaceState() {} }, URLSearchParams, setTimeout, clearTimeout, AbortController, Promise, JSON, String, Array, Math, Date, encodeURIComponent, console,
    localStorage: { getItem() { return null; }, setItem() {} }, matchMedia: () => ({ matches: false }), navigator: {}, window: { scrollTo() {}, print() {} }, fetch: fetchImpl, ...extra };
  vm.createContext(c); return { c, els };
}
const resp = (o) => Promise.resolve({ ok: true, json: () => Promise.resolve(o) });
const chk = (id, state, risk, title = id) => ({ id, title, weight: 10, state, detail: id + " detail", risk, attack: "attack " + id });

test("F4: Top risks rank a fail above a higher-risk warn", () => {
  const { c } = sandbox(() => Promise.reject(new Error("x")));
  vm.runInContext(SCANNER, c);
  const s = c.summarize([chk("csp", "warn", 90), chk("spf", "fail", 10), chk("x", "pass", 50)]);
  assert.equal(s.risks[0].state, "fail"); assert.equal(s.risks[1].state, "warn");
});

test("F5: a scan part that returns {error} without checks is shown as unverified, not dropped", async () => {
  const f = (u) => u.includes("/health") ? Promise.reject(new Error("no")) :
    resp(u.includes("part=reg") ? { domain: "a.example", checks: [chk("reg-lock", "pass", 90)], meta: {} } : u.includes("part=web") ? { error: "rate limited" } : { checks: [chk(u.match(/part=(\w+)/)[1], "pass", 1)], meta: {} });
  const { c, els } = sandbox(f);
  vm.runInContext(SCANNER, c);
  await c.run("a.example");
  const web = vm.runInContext("state.web", c);
  assert.equal(web.checks[0].state, "unverified"); assert.match(web.checks[0].detail, /rate limited/);
  assert.match(els.out.innerHTML, /Partial scan: 1 check/); assert.match(els.out.innerHTML, /Scan group web/);
});

test("F5b: starting a second scan discards late responses from the first", async () => {
  const f = (u) => {
    if (u.includes("/health")) return Promise.reject(new Error("no"));
    const d = decodeURIComponent(u.match(/domain=([^&]+)/)[1]); const p = u.match(/part=(\w+)/)[1];
    const delay = d === "slow.example" ? 120 : 5;
    return new Promise(r => setTimeout(() => r({ ok: true, json: () => Promise.resolve({ domain: d, checks: [chk(p, "pass", 1, d)], meta: {} }) }), delay));
  };
  const { c } = sandbox(f);
  vm.runInContext(SCANNER, c);
  const a = c.run("slow.example"); await new Promise(r => setTimeout(r, 20)); const b = c.run("fast.example");
  await Promise.all([a, b]); await new Promise(r => setTimeout(r, 200));
  const st = vm.runInContext("state", c);
  for (const p of ["reg", "dns", "web", "ext"]) assert.equal(st[p].checks[0].title, "fast.example", p + " leaked from the old scan");
});

test("timeout: a hung scan part ends as unverified instead of spinning forever", { timeout: 5000 }, async () => {
  const f = (u, init) => {
    if (u.includes("/health")) return Promise.reject(new Error("no"));
    if (u.includes("part=ext")) return new Promise((_, rej) => { if (init && init.signal) init.signal.addEventListener("abort", () => rej(new Error("aborted"))); });
    return resp({ domain: "a.example", checks: [chk(u.match(/part=(\w+)/)[1], "pass", 1)], meta: {} });
  };
  const { c } = sandbox(f);
  vm.runInContext(SCANNER, c); vm.runInContext("SCAN_TIMEOUT=50", c);
  const t0 = Date.now(); await c.run("a.example");
  assert.ok(Date.now() - t0 < 8000);
  assert.equal(vm.runInContext("state.ext.checks[0].state", c), "unverified");
});

test("F7: badge + incident inputs accept IDN/punycode TLDs, ports and trailing dots", () => {
  for (const input of ["xn--e1afmkfd.xn--p1ai", "https://Example.COM:443/path", "example.com."]) {
    const { c, els } = sandbox(() => Promise.reject(new Error("x")));
    vm.runInContext(BADGE, c); els.bd.value = input; els.bgo.onclick();
    assert.equal(els.bout && els.bout.style.display, "block", "badge rejected " + input);
    const s2 = sandbox(() => Promise.reject(new Error("x")));
    vm.runInContext(INCIDENT, s2.c); s2.els.id.value = input; s2.els.igo.onclick();
    assert.match(s2.c.location.href, /^\/incident\/[a-z0-9.-]+$/, "incident rejected " + input);
  }
  const { c, els } = sandbox(() => Promise.reject(new Error("x")));
  vm.runInContext(BADGE, c); els.bd.value = "not a domain"; els.bgo.onclick();
  assert.ok(!els.bout || els.bout.style.display !== "block");
});

test("report page: fails ranked above warns (F4) and errored parts listed as unverified (F5)", async () => {
  const html = W.__t.reportPage("a.example"); const code = scripts(html).at(-1);
  const f = (u) => resp(u.includes("/api/status/") ? { status: "ok", label: "secure", changes: [] } :
    u.includes("part=reg") ? { checks: [chk("csp", "warn", 90, "WarnHigh"), chk("spf", "fail", 10, "FailLow")] } :
    u.includes("part=web") ? { error: "rate limited" } : { checks: [] });
  const { c, els } = sandbox(f);
  vm.runInContext(code, c); await new Promise(r => setTimeout(r, 100));
  const h = els.risks.innerHTML;
  assert.ok(h.indexOf("FailLow") >= 0 && h.indexOf("FailLow") < h.indexOf("WarnHigh"), h);
  assert.match(h, /pill unverified/);
});
