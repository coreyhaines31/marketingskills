// Offline tests for the calibration gate. Run: node --test test/calibration.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { wilsonLowerBound, compareToKey, calibrationGate } from "../calibration.mjs";

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-3, `${a} is not ~${b}`);

test("wilsonLowerBound matches reference values", () => {
  assert.equal(wilsonLowerBound(0, 0), 0);
  close(wilsonLowerBound(10, 10), 0.7225);
  close(wilsonLowerBound(20, 20), 0.8389);
  close(wilsonLowerBound(36, 40), 0.7695);
  close(wilsonLowerBound(35, 40), 0.7389);
  // ad-hooks: ~74% on 116 labels
  close(wilsonLowerBound(86, 116), 0.6549);
});

test("wilsonLowerBound rejects impossible counts", () => {
  assert.throws(() => wilsonLowerBound(5, 4));
  assert.throws(() => wilsonLowerBound(-1, 4));
  assert.throws(() => wilsonLowerBound(1.5, 4));
});

test("compareToKey counts agreement and the confusion split", () => {
  const key = [
    { input: "a", verdict: "PASS" },
    { input: "b", verdict: "FAIL" },
    { input: "c", verdict: "FAIL" },
    { input: "d", verdict: "PASS" },
  ];
  const results = [
    { index: 1, verdict: "PASS" },
    { index: 2, verdict: "PASS" }, // too lenient
    { index: 3, verdict: "FAIL" },
    { index: 4, verdict: "FAIL" }, // too harsh
  ];
  const c = compareToKey(key, results);
  assert.equal(c.n, 4);
  assert.equal(c.agree, 2);
  assert.equal(c.falsePass, 1);
  assert.equal(c.falseFail, 1);
  assert.deepEqual(c.disagreements.map((d) => d.input), ["b", "d"]);
});

test("compareToKey refuses results that do not cover the key", () => {
  const key = [{ input: "a", verdict: "PASS" }, { input: "b", verdict: "FAIL" }];
  assert.throws(() => compareToKey(key, [{ index: 1, verdict: "PASS" }]));
  assert.throws(() => compareToKey(key, [{ index: 1, verdict: "PASS" }, { index: 1, verdict: "FAIL" }]));
});

test("perfect agreement on too few labels is still uncalibrated", () => {
  const g = calibrationGate({ agree: 10, n: 10 }, { floor: 0.75 });
  assert.equal(g.status, "uncalibrated");
  close(g.lower, 0.7225);
});

test("enough agreement on enough labels is calibrated", () => {
  assert.equal(calibrationGate({ agree: 36, n: 40 }, { floor: 0.75 }).status, "calibrated");
  assert.equal(calibrationGate({ agree: 35, n: 40 }, { floor: 0.75 }).status, "uncalibrated");
});

test("an empty key is uncalibrated and a floor is required", () => {
  assert.equal(calibrationGate({ agree: 0, n: 0 }, { floor: 0.5 }).status, "uncalibrated");
  assert.throws(() => calibrationGate({ agree: 1, n: 1 }, {}));
});
