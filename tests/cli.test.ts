import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";

const bin = new URL("../bin/ara921", import.meta.url).pathname;

test("CLI: --version, demo e rota", () => {
  assert.match(execFileSync(bin, ["--version"], { encoding: "utf-8" }), /ara921 1\.0\.0/);
  const demo = execFileSync(bin, ["demo"], { encoding: "utf-8" });
  assert.match(demo, /12,6 km · 15,7 min · 2 semáforos/);
  assert.match(demo, /Parque \(61,3 m²\/hab\)/);
  const rota = execFileSync(bin, ["rota", "centro", "parque"], { encoding: "utf-8" });
  assert.match(rota, /Centro → Parque/);
});
