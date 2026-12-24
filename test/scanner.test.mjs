// Regression tests for the scanner/site worker "frontwarden" (serves frontwarden.pages.dev via the Pages SCANNER binding).
// They run against src/frontwarden/worker.js, the exact file that is deployed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadWorker, memKV, installCaches, ctx, fakeNet, ROOT } from "./load.mjs";

const ORIGIN = "https://frontwarden.pages.dev";
const KERNEL_HEAD = readFileSync(join(ROOT, "test/fixtures/kernel-org-head.html"), "utf8");

async function call(W, path, env, net) {
  globalThis.fetch = net; installCaches();
  const c = ctx(); const r = await W.default.fetch(new Request(ORIGIN + path), env, c); await c.done(); return r;
}
const okSite = (extra = {}) => ({
  ns: { "good.example": ["ada.ns.cloudflare.com.", "bob.ns.cloudflare.com."] },
  pages: { "https://good.example/": '<html><head><script src="/app.js"></script></head><body>hi</body></html>', "https://good.example/app.js": "console.log(1)" },
  ...extra,
});

// ---------------- F1: fail closed ----------------
test("F1: nonexistent domain is never 'secure' (status, badge, /v/)", async () => {
  const W = await loadWorker("frontwarden"); const env = { KV: memKV() }; const net = fakeNet({});
  const st = await (await call(W, "/api/status/this-domain-does-not-exist-zzqq.com", env, net)).json();
  assert.notEqual(st.status, "ok"); assert.notEqual(st.label, "secure");
  assert.equal(st.status, "down"); assert.equal(st.label, "unreachable");
  assert.ok(st.checks.filter(c => c.t !== "Not on wallet blocklist").every(c => c.ok !== true), "no site check may pass for a site with no DNS: " + JSON.stringify(st.checks));
  const badge = await (await call(W, "/badge/this-domain-does-not-exist-zzqq.com.svg", env, net)).text();
  assert.ok(!/secure/.test(badge), badge);
  const v = await (await call(W, "/v/this-domain-does-not-exist-zzqq.com", env, net)).text();
  assert.ok(!v.includes("No signs of hijacking"));
});

test("F1: a script bundle that could not be fetched -> drainer check not passed, status 'unverified'", async () => {
  const W = await loadWorker("frontwarden");
  const net = fakeNet(okSite({ pages: { "https://good.example/": '<script src="https://cdn.vendor.example/x.js"></script>' } }));
  globalThis.fetch = net;
  const st = await W.__t.liveStatus("good.example", { KV: memKV() });
  const dr = st.checks.find(c => c.t === "No drainer code");
  assert.equal(dr.ok, null, JSON.stringify(dr)); assert.equal(st.status, "unv"); assert.equal(st.label, "unverified");
});

test("F1: MetaMask list unavailable -> not 'secure'", async () => {
  const W = await loadWorker("frontwarden"); globalThis.fetch = fakeNet(okSite({ mm: null }));
  const st = await W.__t.liveStatus("good.example", { KV: memKV() });
  assert.equal(st.status, "unv");
});

test("F1: healthy site with every check passing is still 'secure' (not over-strict)", async () => {
  const W = await loadWorker("frontwarden"); globalThis.fetch = fakeNet(okSite());
  const st = await W.__t.liveStatus("good.example", { KV: memKV() });
  assert.equal(st.status, "ok", JSON.stringify(st.checks)); assert.equal(st.label, "secure");
});

test("F1: drainer / blocklist still turn the badge red", async () => {
  const W = await loadWorker("frontwarden"); globalThis.fetch = fakeNet(okSite({ mm: { blacklist: ["good.example"], whitelist: [] } }));
  const st = await W.__t.liveStatus("good.example", { KV: memKV() });
  assert.equal(st.status, "bad");
});

// ---------------- F2: commented-out scripts ----------------
test("F2: IE conditional-comment scripts are ignored (kernel.org fixture)", async () => {
  const W = await loadWorker("frontwarden");
  const urls = W.__t.scriptSrcs(KERNEL_HEAD, "https://www.kernel.org/").map(s => s.url);
  assert.ok(!urls.some(u => /html5shiv|IE8\.js/.test(u)), urls.join(","));
});

test("F2: '<!--' inside a JS string cannot hide a real script tag (no bypass)", async () => {
  const W = await loadWorker("frontwarden");
  const html = '<script>var a="<!--";</script><script src="https://evil.example/drain.js"></script><script>var b="-->";</script>';
  const urls = W.__t.scriptSrcs(html, "https://site.example/").map(s => s.url);
  assert.ok(urls.includes("https://evil.example/drain.js"), urls.join(","));
  assert.ok(W.__t.inlineScripts(html).includes('var a="<!--"'));
});

test("F2: real scripts kept; ld+json/templates/nomodule skipped; downlevel-revealed kept", async () => {
  const W = await loadWorker("frontwarden");
  const html = '<!-- <script src="/old.js"></script> --><script src="/a.js"></script><script type="module" src="/m.js"></script>' +
    '<script type="application/ld+json" src="/ld.json"></script><script type="text/template" src="/t.html"></script><script nomodule src="/legacy.js"></script>' +
    '<![if !IE]><script src="/modern.js"></script><![endif]><!-->x<!--->y<script src="/after.js"></script>';
  const urls = W.__t.scriptSrcs(html, "https://s.example/").map(s => new URL(s.url).pathname);
  assert.deepEqual(urls.sort(), ["/a.js", "/after.js", "/m.js", "/modern.js"]);
});

test("F2: kernel.org-like page with dead commented scripts gets a complete drainer scan", async () => {
  const W = await loadWorker("frontwarden");
  globalThis.fetch = fakeNet({ ns: { "kernel.example": ["ns1.kernel.example."] }, pages: { "https://kernel.example/": KERNEL_HEAD } });
  const st = await W.__t.liveStatus("kernel.example", { KV: memKV() });
  assert.equal(st.checks.find(c => c.t === "No drainer code").ok, true);
  assert.equal(st.status, "ok");
});

// ---------------- F3: baselines ----------------
test("F3: anonymous lookup of an unmonitored domain writes no baseline", async () => {
  const W = await loadWorker("frontwarden"); globalThis.fetch = fakeNet(okSite()); const KV = memKV();
  const st = await W.__t.liveStatus("good.example", { KV });
  assert.equal(KV.puts.filter(p => p.k.startsWith("tb:base:")).length, 0); assert.equal(st.baselineNew, false);
});

test("F3: monitored domain gets a baseline only from a complete snapshot", async () => {
  const W = await loadWorker("frontwarden");
  globalThis.fetch = fakeNet(okSite({ mm: null })); let KV = memKV({ doms: ["good.example"] });
  await W.__t.liveStatus("good.example", { KV });
  assert.equal(KV.puts.filter(p => p.k.startsWith("tb:base:")).length, 0, "incomplete snapshot must not baseline");
  const W2 = await loadWorker("frontwarden"); globalThis.fetch = fakeNet(okSite()); KV = memKV({ doms: ["good.example"] });
  const st = await W2.__t.liveStatus("good.example", { KV });
  assert.equal(KV.puts.filter(p => p.k === "tb:base:good.example").length, 1); assert.equal(st.baselineNew, true);
  // existing baseline is never replaced by a lookup
  await W2.__t.liveStatus("good.example", { KV });
  assert.equal(KV.puts.filter(p => p.k === "tb:base:good.example").length, 1);
});

test("F3: existing baseline still detects a nameserver change", async () => {
  const W = await loadWorker("frontwarden"); globalThis.fetch = fakeNet(okSite());
  const KV = memKV({ "tb:base:good.example": { ns: ["old.ns.example"], tpHosts: [], at: "2026-12-01T00:00:00.000Z" } });
  const st = await W.__t.liveStatus("good.example", { KV });
  assert.equal(st.status, "warn"); assert.match(st.changes[0], /Nameservers changed/);
});

// ---------------- F6: machine-readable time ----------------
test("F6: status carries a strict ISO 'at' and epoch 'atMs'", async () => {
  const W = await loadWorker("frontwarden"); globalThis.fetch = fakeNet(okSite());
  const st = await W.__t.liveStatus("good.example", { KV: memKV() });
  assert.match(st.at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/); assert.equal(Date.parse(st.at), st.atMs);
});

// ---------------- F8 / F9: headers and 404s ----------------
test("F8: cache-control on homepage, guide, status, badge, report", async () => {
  const W = await loadWorker("frontwarden"); const env = { KV: memKV() }; const net = fakeNet(okSite());
  for (const p of ["/", "/guide", "/api/status/good.example", "/badge/good.example.svg", "/report/good.example", "/v/good.example"]) {
    const r = await call(W, p, env, net);
    assert.equal(r.status, 200, p); assert.ok(r.headers.get("cache-control"), "missing cache-control on " + p);
  }
  const st = await call(W, "/api/status/good.example", env, net);
  assert.match(st.headers.get("cache-control"), /max-age=30/);
});

test("F9: unknown paths are real 404s; real pages still 200", async () => {
  const W = await loadWorker("frontwarden"); const env = { KV: memKV() }; const net = fakeNet({});
  for (const p of ["/definitely-not-a-page-xyz", "/incident/", "/wp-login.php"]) assert.equal((await call(W, p, env, net)).status, 404, p);
  const home = await call(W, "/", env, net); assert.equal(home.status, 200); assert.match(await home.text(), /<title>Frontwarden/);
  assert.equal((await call(W, "/guide", env, net)).status, 200);
  assert.equal((await call(W, "/hero.webp", env, net)).status, 200);
  assert.equal((await call(W, "/favicon.svg", env, net)).status, 200);
  assert.equal((await call(W, "/api/scan?domain=localhost", env, net)).status, 400);
});

// ---------------- perf: MetaMask list cached in-isolate ----------------
test("perf: MetaMask list is downloaded once per 10 min, not per status call", async () => {
  const W = await loadWorker("frontwarden"); const log = []; globalThis.fetch = fakeNet(okSite({ log }));
  await W.__t.liveStatus("good.example", { KV: memKV() }); await W.__t.liveStatus("good.example", { KV: memKV() });
  assert.equal(log.filter(u => u.includes("eth-phishing-detect")).length, 1);
});

test("cache namespaces were bumped so pre-fix cached results (fail-open) are never served", async () => {
  const s = readFileSync(join(ROOT, process.env.FW_SRC_DIR ? join(process.env.FW_SRC_DIR, "frontwarden/worker.js") : "src/frontwarden/worker.js"), "utf8");
  assert.ok(!s.includes("cache.unhijack/tb1/"), "status cache key must not be tb1 (old fail-open results)");
  assert.ok(!s.includes("cache.unhijack/v2/"), "scan cache key must not be v2 (old comment-blind results)");
});

test("F1 (root cause): Cloudflare 'error code: 1016' / HTTP 530 for an unresolvable host is not a fetched homepage", async () => {
  const W = await loadWorker("frontwarden"); const cf = { status: 530, body: "error code: 1016" };
  globalThis.fetch = fakeNet({ pages: { "https://nx-zz.example/": cf, "https://www.nx-zz.example/": cf } });
  const st = await W.__t.liveStatus("nx-zz.example", { KV: memKV() });
  assert.equal(st.status, "down", JSON.stringify(st.checks)); assert.equal(st.label, "unreachable");
  assert.equal(st.checks.find(c => c.t === "No drainer code").ok, null);
  assert.equal(st.checks.find(c => c.t === "No new script sources").ok, null);
});

test("F1: homepage answering HTTP 404/500 is not a passed content scan", async () => {
  const W = await loadWorker("frontwarden");
  globalThis.fetch = fakeNet(okSite({ pages: { "https://good.example/": { status: 500, body: "<html>oops</html>" } } }));
  const st = await W.__t.liveStatus("good.example", { KV: memKV() });
  assert.equal(st.checks.find(c => c.t === "No drainer code").ok, null); assert.equal(st.status, "unv");
});
