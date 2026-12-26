// Sanity-check the same public CLI grader and fixture oracle used by the offline exercise.
import assert from "node:assert/strict";
import { appendFileSync, copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const fixture = new URL("recover-and-rotate/", import.meta.url);
const cwd = mkdtempSync(join(tmpdir(), "follow-up-check-"));
const run = (rel) => {
  const res = spawnSync(process.execPath, [fileURLToPath(new URL(rel, fixture))], {
    cwd, encoding: "utf8", env: { ...process.env, EVAL_METRICS_OUT: "" },
  });
  if (res.error) throw res.error;
  assert.equal(res.signal, null, "subprocess terminated by signal");
  return res;
};
const grade = (expectedStatus) => {
  const res = run("tests/grade.mjs");
  assert.equal(res.status, expectedStatus, res.stderr);
  return JSON.parse(res.stdout);
};
try {
  const source = join(cwd, "state.json");
  copyFileSync(new URL("environment/state.json", fixture), source);
  assert.equal(grade(1).score, 0, "no output must score zero");
  console.log("No-op: 0.0");

  const oracle = run("solution/solve.mjs");
  assert.equal(oracle.status, 0, oracle.stderr);
  assert.equal(grade(0).score, 1, "oracle must pass all gates");
  console.log("Oracle: 1.0");

  // Change only source bytes, leaving valid JSON and the correct oracle decision.
  appendFileSync(source, "\n");
  const tampered = grade(1);
  assert.equal(tampered.metrics.source_untouched, 0);
  assert.ok(tampered.score < 1);
  console.log("Modified source: rejected");
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
