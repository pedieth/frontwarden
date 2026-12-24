// 2026-12-13: WEBHOOK_SECRET was a plain_text binding (readable in the dashboard and in the settings API).
// It is now secret_text. secret_bindings.json is the policy deploy.sh and smoke.sh enforce against live settings;
// these tests keep that policy complete and in step with the code.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const policy = JSON.parse(fs.readFileSync(path.join(ROOT, "secret_bindings.json"), "utf8"));
const SECRETISH = /(SECRET|TOKEN|KEY|PASSWORD)$/;

test("WEBHOOK_SECRET, TG_TOKEN and CERTSPOTTER_KEY must be secret_text on the monitor", () => {
  for (const n of ["WEBHOOK_SECRET", "TG_TOKEN", "CERTSPOTTER_KEY"]) assert.ok(policy["frontwarden-monitor"].includes(n), n + " missing from secret_bindings.json");
});

for (const w of ["frontwarden", "frontwarden-monitor"]) test(`every secret-looking env binding used by ${w} is in the secret_text policy`, () => {
  const src = fs.readFileSync(path.join(ROOT, "src", w, "worker.js"), "utf8");
  const used = [...new Set([...src.matchAll(/env\.([A-Z_][A-Z0-9_]*)/g)].map(m => m[1]))].filter(n => SECRETISH.test(n));
  assert.ok(used.length > 0);
  for (const n of used) assert.ok((policy[w] || []).includes(n), `${w} uses env.${n} but secret_bindings.json does not require it to be secret_text`);
});

test("deploy.sh and smoke.sh enforce the policy, and never print binding values", () => {
  const d = fs.readFileSync(path.join(ROOT, "deploy.sh"), "utf8"), s = fs.readFileSync(path.join(ROOT, "smoke.sh"), "utf8");
  assert.match(d, /secret_bindings\.json/); assert.match(s, /secret_bindings\.json/);
  assert.ok(!/\.text\b/.test(s.replace(/r\.text\b/g, "")), "smoke.sh must not read binding .text values");
});
