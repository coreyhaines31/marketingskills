#!/usr/bin/env node
// Grade answers to the revops pipeline-math task.
//
//   node judges/revops-pipeline-math/run.mjs answer.md [more.md ...]
//   node judges/revops-pipeline-math/run.mjs --checks-only answer.md   # no API key, no model calls
//   node judges/revops-pipeline-math/run.mjs --build-key               # regenerate answer-key.json
//
// Prints a JSON report. The arithmetic assertion is graded by code. The other
// four go to the LLM judge only if it first clears the calibration gate on
// answer-key.json (Wilson 95% lower bound >= spec.json gate.floor); otherwise
// they are reported as "uncalibrated" with no verdict. Needs ANTHROPIC_API_KEY
// or OPENAI_API_KEY unless --checks-only.

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { evaluate, runChecks, buildAnswerKey, loadSpec, loadLabeled, JUDGE_DIR } from "./pipeline-math.mjs";

const args = process.argv.slice(2);

if (args.includes("--build-key")) {
  const key = buildAnswerKey(loadSpec(), loadLabeled());
  writeFileSync(resolve(JUDGE_DIR, "answer-key.json"), JSON.stringify(key, null, 2) + "\n");
  console.error(`wrote ${key.length} items to answer-key.json`);
  process.exit(0);
}

const checksOnly = args.includes("--checks-only");
const files = args.filter((a) => !a.startsWith("--"));
if (!files.length) {
  console.error("Usage: node judges/revops-pipeline-math/run.mjs [--checks-only] answer.md [more.md ...]");
  process.exit(1);
}
const responses = files.map((f) => readFileSync(f, "utf8"));

const report = checksOnly
  ? { calibration: null, responses: responses.map((r, i) => ({ index: i + 1, checks: runChecks(r), llm: { status: "not run" } })) }
  : await evaluate(responses);

report.responses.forEach((r, i) => (r.file = files[i]));
console.log(JSON.stringify(report, null, 2));
