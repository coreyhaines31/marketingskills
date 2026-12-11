// revops-pipeline-math: grades an agent's answer to the revops pipeline-math
// task (spec.json) against its five assertions.
//
//   a1 (arithmetic)       -> deterministic code grader, always reported
//   a2-a5 (judgement)     -> LLM judge (JUDGE.md), reported only when the judge
//                            clears the Wilson-95% calibration gate on
//                            answer-key.json; otherwise "uncalibrated"
//
// This module has no side effects on import. run.mjs is the CLI.

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { grade as llmGrade } from "../../lib.mjs";
import { compareToKey, calibrationGate } from "../../calibration.mjs";

export const JUDGE_DIR = dirname(fileURLToPath(import.meta.url));
const BATCH = 20;

export const loadSpec = () => JSON.parse(readFileSync(resolve(JUDGE_DIR, "spec.json"), "utf8"));
export const loadLabeled = () => JSON.parse(readFileSync(resolve(JUDGE_DIR, "labeled-responses.json"), "utf8"));
export const loadKey = () => JSON.parse(readFileSync(resolve(JUDGE_DIR, "answer-key.json"), "utf8"));

// --- deterministic grader ---------------------------------------------------

// Pull every number out of free text. "7,620" and "7.6K" are one number each;
// "160, 267, 762" is three. A unit attached with no space is kept: "%" and
// "x"/"×" (a multiple). A leading "$" marks money.
export function parseNumbers(text) {
  const re = /(\$)?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)([kKmM](?![A-Za-z]))?(%|×|x(?![A-Za-z]))?/g;
  const out = [];
  for (const m of text.matchAll(re)) {
    const prev = m.index > 0 ? text[m.index - 1] : "";
    if (/[A-Za-z\d.]/.test(prev)) continue; // inside a word ("Q1", "a1") or a decimal tail
    let value = Number(m[2].replace(/,/g, ""));
    if (m[3]) value *= /k/i.test(m[3]) ? 1e3 : 1e6;
    const unit = m[4] === "%" ? "%" : m[4] ? "x" : null;
    out.push({ value, unit, money: Boolean(m[1]), raw: m[0] });
  }
  return out;
}

const near = (v, target, tol) => Math.abs(v - target) <= tol * target;

// Unrounded targets from the task's inputs (see pipeline-math reference).
const WINS = 1_200_000 / 30_000;      // 40
const OPPS = WINS / 0.25;             // 160
const SQLS = OPPS / 0.6;              // 266.67
const MQLS = SQLS / 0.35;             // 761.9
const LEADS = MQLS / 0.1;             // 7,619.05
const PIPELINE = OPPS * 30_000;       // $4.8M
const TOL = 0.02; // "about": accepts 7,620 and the round-each-step 7,630; rejects a skipped stage

// A check passes when one sentence mentions the quantity and contains a
// matching number of the right kind (a plain count, or money).
function sentenceHas(text, topic, target, kind = "count") {
  const sentences = text.split(/\n+|(?<=[.!?])\s+/);
  for (const s of sentences) {
    if (!topic.test(s)) continue;
    for (const n of parseNumbers(s)) {
      if (n.unit) continue;
      if ((kind === "money") !== n.money) continue;
      if (near(n.value, target, TOL)) return { verdict: "PASS", evidence: s.trim() };
    }
  }
  return { verdict: "FAIL", evidence: null };
}

export function runChecks(response) {
  const opps = sentenceHas(response, /opportunit|\bopps?\b/i, OPPS);
  const leads = sentenceHas(response, /\bleads?\b/i, LEADS);
  const a1 = opps.verdict === "PASS" && leads.verdict === "PASS";
  return {
    a1: {
      assertion: "a1",
      verdict: a1 ? "PASS" : "FAIL",
      detail: { opportunities: opps, leads },
    },
    // expected_output figures: reported, not part of any assertion
    wins: { assertion: null, ...sentenceHas(response, /\bwins?\b|\bdeals?\b/i, WINS) },
    sqls: { assertion: null, ...sentenceHas(response, /\bSQLs?\b/, SQLS) },
    mqls: { assertion: null, ...sentenceHas(response, /\bMQLs?\b/, MQLS) },
    pipeline: { assertion: null, ...sentenceHas(response, /pipeline/i, PIPELINE, "money") },
  };
}

// --- LLM path ---------------------------------------------------------------

// One judge item = one (assertion, response) pair, delimited so several can
// share a batch without their boundaries blurring.
export function formatPair(assertion, response) {
  return `<assertion>${assertion.text}</assertion>\n<response>\n${response}\n</response>`;
}

// answer-key.json is generated from labeled-responses.json: one harness-shaped
// { input, verdict } item per (response, LLM assertion). Extra fields are
// ignored by harness.mjs.
export function buildAnswerKey(spec, labeled) {
  const llm = spec.assertions.filter((a) => a.grader === "llm");
  return labeled.flatMap((r) =>
    llm.map((a) => ({
      input: formatPair(a, r.response),
      verdict: r.labels[a.id] ? "PASS" : "FAIL",
      response: r.id,
      assertion: a.id,
      labeled_by: r.labeled_by,
    })),
  );
}

// "seed" while any key item still carries a seed label (or none at all);
// "human" once every item names a human labeller.
export function labelProvenance(key) {
  return key.every((k) => typeof k.labeled_by === "string" && !/^seed\b/i.test(k.labeled_by)) ? "human" : "seed";
}

async function gradeAll(gradeFn, inputs) {
  const results = [];
  let tokens = 0;
  for (let i = 0; i < inputs.length; i += BATCH) {
    const out = await gradeFn(JUDGE_DIR, inputs.slice(i, i + BATCH));
    tokens += (out.usage?.input ?? 0) + (out.usage?.output ?? 0);
    for (const r of out.results) results.push({ ...r, index: r.index + i });
  }
  return { results, tokens };
}

// Grade responses. Deterministic checks always run. The LLM judge is first
// measured against the labelled key; only if the Wilson lower bound of that
// agreement clears spec.gate.floor are its verdicts on the responses used.
export async function evaluate(responses, opts = {}) {
  const spec = opts.spec ?? loadSpec();
  const key = opts.key ?? loadKey();
  const gradeFn = opts.grade ?? llmGrade;
  const llm = spec.assertions.filter((a) => a.grader === "llm");

  const calib = await gradeAll(gradeFn, key.map((k) => k.input));
  const cmp = compareToKey(key, calib.results);
  const gate = calibrationGate(cmp, spec.gate);
  let tokens = calib.tokens;

  let scored = null;
  if (gate.status === "calibrated") {
    const pairs = responses.flatMap((resp) => llm.map((a) => formatPair(a, resp)));
    const out = await gradeAll(gradeFn, pairs);
    tokens += out.tokens;
    scored = out.results.sort((x, y) => x.index - y.index);
  }

  return {
    calibration: { ...gate, labels: labelProvenance(key), falsePass: cmp.falsePass, falseFail: cmp.falseFail, disagreements: cmp.disagreements },
    tokens,
    responses: responses.map((resp, i) => ({
      index: i + 1,
      checks: runChecks(resp),
      llm: {
        status: gate.status,
        assertions: Object.fromEntries(
          llm.map((a, j) => {
            const r = scored?.[i * llm.length + j];
            return [a.id, r ? { verdict: r.verdict, reasoning: r.reasoning ?? null } : null];
          }),
        ),
      },
    })),
  };
}
