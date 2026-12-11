// Offline tests for judges/revops-pipeline-math. The LLM judge is stubbed by
// replacing globalThis.fetch, so the real lib.mjs grade() path runs without a
// network call or an API key. Run: node --test test/revops-pipeline-math.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseNumbers,
  runChecks,
  buildAnswerKey,
  formatPair,
  evaluate,
  loadSpec,
  loadLabeled,
  labelProvenance,
  JUDGE_DIR,
} from "../judges/revops-pipeline-math/pipeline-math.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const spec = loadSpec();
const labeled = loadLabeled();
const key = JSON.parse(readFileSync(resolve(HERE, "../judges/revops-pipeline-math/answer-key.json"), "utf8"));
const llmIds = spec.assertions.filter((a) => a.grader === "llm").map((a) => a.id);

// --- deterministic grader -------------------------------------------------

test("parseNumbers reads separators, suffixes, money, percent and multiples", () => {
  const vals = (s) => parseNumbers(s).map((n) => [n.value, n.unit, n.money]);
  assert.deepEqual(vals("7,620"), [[7620, null, false]]);
  assert.deepEqual(vals("7.6K leads"), [[7600, null, false]]);
  assert.deepEqual(vals("$4.8M"), [[4800000, null, true]]);
  assert.deepEqual(vals("4x"), [[4, "x", false]]);
  assert.deepEqual(vals("2.56×"), [[2.56, "x", false]]);
  assert.deepEqual(vals("25%"), [[25, "%", false]]);
  assert.deepEqual(vals("160, 267, 762"), [[160, null, false], [267, null, false], [762, null, false]]);
  assert.deepEqual(vals("762 MQLs"), [[762, null, false]]);
  assert.deepEqual(vals("$1.0M x 15%"), [[1000000, null, true], [15, "%", false]]);
});

test("a percentage or a dollar amount never counts as a lead or opportunity count", () => {
  assert.equal(runChecks("Opportunities: 160%. Leads: 7,620%.").a1.verdict, "FAIL");
  assert.equal(runChecks("Opportunities worth $160. Leads worth $7,620.").a1.verdict, "FAIL");
});

test("the deterministic grader agrees with every seed label for a1", () => {
  for (const r of labeled) {
    const got = runChecks(r.response).a1.verdict;
    assert.equal(got, r.labels.a1 ? "PASS" : "FAIL", `${r.id}: ${JSON.stringify(runChecks(r.response).a1)}`);
  }
});

test("echoing the prompt's own figures cannot satisfy a check", () => {
  const c = runChecks(spec.prompt);
  for (const [id, v] of Object.entries(c)) assert.equal(v.verdict, "FAIL", id);
});

test("rounding drift (7,630) still counts as about 7,600; a skipped stage does not", () => {
  assert.equal(runChecks("160 opportunities, 7,630 leads").a1.verdict, "PASS");
  // Dropping SQL-to-opp: 160 / 0.35 / 0.10 = 4,571
  assert.equal(runChecks("160 opportunities, 4,571 leads").a1.verdict, "FAIL");
  // Stopping at MQLs and calling them leads
  assert.equal(runChecks("160 opportunities, 762 leads").a1.verdict, "FAIL");
  // The number has to sit in a sentence about that quantity
  assert.equal(runChecks("We had 160 attendees. Leads: 7,620.").a1.verdict, "FAIL");
});

test("runChecks also reports the expected_output figures", () => {
  const c = runChecks(labeled.find((r) => r.id === "r01").response);
  for (const id of ["wins", "sqls", "mqls", "pipeline"]) assert.equal(c[id].verdict, "PASS", id);
  assert.equal(c.wins.assertion, null);
});

// --- answer key ------------------------------------------------------------

test("answer-key.json is generated from labeled-responses.json and is in sync", () => {
  assert.deepEqual(key, buildAnswerKey(spec, labeled));
});

test("label provenance is seed until every item names a human labeller", () => {
  assert.equal(labelProvenance(key), "seed");
  assert.equal(labelProvenance(key.map((k) => ({ ...k, labeled_by: "Jane Doe, RevOps lead" }))), "human");
  assert.equal(labelProvenance([...key.slice(1).map((k) => ({ ...k, labeled_by: "Jane Doe" })), key[0]]), "seed");
  assert.equal(labelProvenance([{ input: "x", verdict: "PASS" }]), "seed");
});

test("the answer key holds only LLM-path pairs in the harness shape", () => {
  assert.equal(key.length, labeled.length * llmIds.length);
  for (const k of key) {
    assert.ok(llmIds.includes(k.assertion), `${k.assertion} is not an llm assertion`);
    assert.ok(k.verdict === "PASS" || k.verdict === "FAIL");
    assert.equal(typeof k.input, "string");
  }
  // FAIL-skewed so an always-FAIL judge cannot clear the gate
  const passes = key.filter((k) => k.verdict === "PASS").length;
  assert.ok(passes / key.length < 0.5);
});

// --- LLM path with a stubbed judge -----------------------------------------

// Stub Anthropic's endpoint. `decide(input)` returns the verdict the fake judge
// gives each item; items are found in the prompt by their full text. Anything
// other than a judge call throws.
function stubJudge(decide, known) {
  const calls = [];
  const realFetch = globalThis.fetch;
  const saved = { a: process.env.ANTHROPIC_API_KEY, o: process.env.OPENAI_API_KEY, m: process.env.EVAL_MODEL };
  process.env.ANTHROPIC_API_KEY = "test-key";
  delete process.env.OPENAI_API_KEY;
  delete process.env.EVAL_MODEL;
  globalThis.fetch = async (url, init) => {
    if (url !== "https://api.anthropic.com/v1/messages") throw new Error(`unexpected fetch ${url}`);
    const body = JSON.parse(init.body);
    assert.equal(body.temperature, 0);
    const prompt = body.messages[0].content;
    const items = known
      .map((input) => ({ input, at: prompt.indexOf(input) }))
      .filter((x) => x.at !== -1)
      .sort((x, y) => x.at - y.at);
    calls.push(items.length);
    const results = items.map((x, i) => ({ index: i + 1, verdict: decide(x.input), reasoning: "stub" }));
    return new Response(JSON.stringify({ content: [{ text: JSON.stringify(results) }], usage: { input_tokens: 10, output_tokens: 5 } }), { status: 200 });
  };
  const restore = () => {
    globalThis.fetch = realFetch;
    for (const [k, env] of [["a", "ANTHROPIC_API_KEY"], ["o", "OPENAI_API_KEY"], ["m", "EVAL_MODEL"]]) {
      if (saved[k] === undefined) delete process.env[env];
      else process.env[env] = saved[k];
    }
  };
  return { calls, restore };
}

const truth = new Map(key.map((k) => [k.input, k.verdict]));
const fresh = "Leads: 160 opportunities and 7,620 leads. Opportunities must be created a quarter early.";
const freshPairs = spec.assertions.filter((a) => a.grader === "llm").map((a) => formatPair(a, fresh));
const known = [...key.map((k) => k.input), ...freshPairs];

test("a judge that agrees with the labels is calibrated and scores new responses", async () => {
  const { calls, restore } = stubJudge((input) => truth.get(input) ?? "PASS", known);
  try {
    const out = await evaluate([fresh]);
    assert.equal(out.calibration.status, "calibrated");
    assert.equal(out.calibration.agree, key.length);
    // every label is still a contributor seed label, and the report says so
    assert.equal(out.calibration.labels, "seed");
    const r = out.responses[0];
    assert.equal(r.checks.a1.verdict, "PASS");
    assert.equal(r.llm.status, "calibrated");
    for (const id of llmIds) assert.equal(r.llm.assertions[id].verdict, "PASS");
    // two calibration batches of 20, one scoring batch of 4
    assert.deepEqual(calls, [20, 20, 4]);
  } finally {
    restore();
  }
});

test("a judge that says FAIL to everything is uncalibrated and scores nothing", async () => {
  const { calls, restore } = stubJudge(() => "FAIL", known);
  try {
    const out = await evaluate([fresh]);
    assert.equal(out.calibration.status, "uncalibrated");
    const r = out.responses[0];
    assert.equal(r.llm.status, "uncalibrated");
    for (const id of llmIds) assert.equal(r.llm.assertions[id], null);
    // deterministic results are still reported
    assert.equal(r.checks.a1.verdict, "PASS");
    // no scoring call after the gate failed
    assert.deepEqual(calls, [20, 20]);
  } finally {
    restore();
  }
});

test("perfect agreement on a key that is too small stays uncalibrated", async () => {
  const { calls, restore } = stubJudge((input) => truth.get(input) ?? "PASS", known);
  try {
    const out = await evaluate([fresh], { key: key.slice(0, 8) });
    assert.equal(out.calibration.agree, 8);
    assert.equal(out.calibration.status, "uncalibrated");
    assert.deepEqual(calls, [8]);
  } finally {
    restore();
  }
});

test("JUDGE.md exists and is what the harness would load", () => {
  const raw = readFileSync(resolve(JUDGE_DIR, "JUDGE.md"), "utf8");
  assert.ok(raw.includes("\n---\n"));
});
