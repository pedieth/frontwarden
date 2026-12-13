#!/usr/bin/env python3
"""Smoke + latency check for Frontwarden.
usage: smoke.sh pre                       -> measure only, print JSON
       smoke.sh post <pre.json> [worker]  -> assert behaviour + latency vs pre, exit 1 on any failure
worker: unhijack | unhijack-monitor | all (default all).
Env (optional): FW_SITE_URL, FW_MONITOR_URL (see WORKERS.md)."""
import json, os, subprocess, sys, statistics, time

SITE = os.environ.get("FW_SITE_URL", "https://frontwarden.pages.dev")
MON = os.environ.get("FW_MONITOR_URL", "https://unhijack-monitor.pedieth.workers.dev")
NX = "this-domain-does-not-exist-zzqq.com"
mode = sys.argv[1] if len(sys.argv) > 1 else "pre"
pre = json.load(open(sys.argv[2])) if mode == "post" and len(sys.argv) > 2 else {}
worker = sys.argv[3] if len(sys.argv) > 3 else "all"
out = {"mode": mode, "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "latency": {}, "checks": {}, "failures": []}


def get(url):
    r = subprocess.run(["curl", "-sS", "-o", "/tmp/fw-smoke-body", "-D", "/tmp/fw-smoke-h", "-w", "%{http_code} %{time_starttransfer}",
                        "--max-time", "40", "-H", "user-agent: frontwarden-smoke/1", url], capture_output=True, text=True)
    code, ttfb = (r.stdout.split() + ["0", "99"])[:2]
    body = open("/tmp/fw-smoke-body", "rb").read().decode("utf-8", "replace")
    hdr = {}
    for line in open("/tmp/fw-smoke-h", encoding="latin-1").read().splitlines():
        if ":" in line: k, v = line.split(":", 1); hdr[k.strip().lower()] = v.strip()
    return int(code), float(ttfb), body, hdr


def lat(name, url, n=3):
    vals = []
    for _ in range(n):
        c, t, b, h = get(url); vals.append(t)
    m = statistics.median(vals); out["latency"][name] = round(m, 3)
    if mode == "post" and name in pre.get("latency", {}):
        p = pre["latency"][name]; limit = max(1.5 * p, p + 0.4)
        if m > limit and m > 0.8: out["failures"].append(f"latency {name}: {m:.2f}s > {limit:.2f}s (pre {p:.2f}s)")
    if mode == "post" and m > 2.5: out["failures"].append(f"latency {name}: {m:.2f}s > 2.5s absolute")
    return c, b, h


def check(name, cond, detail=""):
    out["checks"][name] = bool(cond)
    if mode == "post" and not cond: out["failures"].append(f"{name} {detail}".strip())


if worker in ("all", "unhijack"):
    c, b, h = lat("home", SITE + "/")
    check("home 200 + title", c == 200 and "<title>Frontwarden" in b, f"code={c}")
    get(SITE + "/api/status/uniswap.org")  # warm the server-side cache
    c, b, h = lat("status_cached", SITE + "/api/status/uniswap.org")
    try: st = json.loads(b)
    except Exception: st = {}
    out["uniswap"] = {k: st.get(k) for k in ("status", "label", "at")} | {"checks": [(x.get("t"), x.get("ok")) for x in st.get("checks", [])]}
    check("status uniswap valid", c == 200 and st.get("status") in ("ok", "warn", "bad", "unv", "down", "unk"), f"code={c} body={b[:120]}")
    c, t, b, h = get(SITE + f"/api/status/{NX}")
    try: nx = json.loads(b)
    except Exception: nx = {}
    out["nonexistent"] = {k: nx.get(k) for k in ("status", "label")}
    check("nonexistent not secure", c == 200 and nx.get("status") not in (None, "ok") and nx.get("label") != "secure", f"got {nx.get('status')}/{nx.get('label')}")
    c, t, b, h = get(SITE + f"/badge/{NX}.svg"); check("nonexistent badge not secure", c == 200 and "secure" not in b, f"code={c}")
    c, t, b, h = get(SITE + "/badge/uniswap.org.svg"); check("badge svg", c == 200 and b.startswith("<svg"), f"code={c}")
    c, t, b, h = get(SITE + "/definitely-not-a-page-xyz"); check("unknown path 404", c == 404, f"code={c}")
    c, t, b, h = get(SITE + "/guide"); check("guide 200", c == 200 and "checklist" in b, f"code={c}")
    c, t, b, h = get(SITE + "/hero.webp"); check("hero asset", c == 200, f"code={c}")
    c, t, b, h = get(SITE + "/api/scan?domain=localhost"); check("bad domain 400", c == 400, f"code={c}")
    c, t, b, h = get(SITE + "/v/uniswap.org"); check("verify page", c == 200 and "Frontwarden" in b, f"code={c}")
    c, t, b, h = get(SITE + "/"); check("security headers kept (Pages)", "content-security-policy" in h and "strict-transport-security" in h)

if worker in ("all", "unhijack-monitor"):
    c, b, h = lat("health", MON + "/health")
    try: hj = json.loads(b)
    except Exception: hj = {}
    out["health"] = hj
    check("health ok", c == 200 and hj.get("ok") is True and isinstance(hj.get("domains"), int), f"code={c} body={b[:100]}")
    c, t, b, h = get(MON + "/tg2"); check("tg2 GET not processed", c in (301, 302, 403, 404, 405), f"code={c}")

print(json.dumps(out, indent=1))
sys.exit(1 if out["failures"] else 0)
