// Calibration gate for LLM judges. Pure functions, no I/O, no model calls.
//
// A judge's agreement with its human-labelled answer key is a sample, not a
// fact: 10/10 agreement is weak evidence, 74/100 is stronger. The gate uses the
// Wilson score interval's lower bound, so a judge is trusted only when even the
// pessimistic end of its 95% interval clears a per-judge floor. Below the floor
// the caller should report "uncalibrated" and withhold the judge's verdicts.

// Lower bound of the Wilson score interval for k agreements out of n.
// z = 1.96 gives the two-sided 95% interval.
export function wilsonLowerBound(k, n, z = 1.96) {
  if (!Number.isInteger(k) || !Number.isInteger(n) || k < 0 || n < 0 || k > n) {
    throw new Error(`wilsonLowerBound needs integers 0 <= k <= n (got k=${k}, n=${n})`);
  }
  if (n === 0) return 0;
  const p = k / n;
  const z2 = z * z;
  const centre = p + z2 / (2 * n);
  const margin = z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return (centre - margin) / (1 + z2 / n);
}

// Compare judge results ([{ index, verdict }], 1-based) with a labelled key
// ([{ input, verdict }]). Every key item must have exactly one result.
export function compareToKey(key, results) {
  const byIdx = new Map();
  for (const r of results) {
    if (!Number.isInteger(r?.index) || r.index < 1 || r.index > key.length) throw new Error(`Result index out of range: ${r?.index}`);
    if (byIdx.has(r.index)) throw new Error(`Duplicate result index: ${r.index}`);
    byIdx.set(r.index, r);
  }
  if (byIdx.size !== key.length) throw new Error(`Expected ${key.length} results, got ${byIdx.size}`);

  let agree = 0, falsePass = 0, falseFail = 0;
  const disagreements = [];
  key.forEach((item, i) => {
    const judge = byIdx.get(i + 1).verdict;
    if (judge === item.verdict) return agree++;
    if (item.verdict === "FAIL") falsePass++;
    else falseFail++;
    disagreements.push({ index: i + 1, input: item.input, human: item.verdict, judge });
  });
  return { n: key.length, agree, falsePass, falseFail, disagreements };
}

// Decide whether a judge's verdicts may be used. `floor` is required: each
// judge sets its own, next to its answer key, because a sensible floor depends
// on how many labels the key has.
export function calibrationGate({ agree, n }, { floor, z = 1.96 } = {}) {
  if (typeof floor !== "number" || floor < 0 || floor > 1) throw new Error("calibrationGate needs a floor between 0 and 1");
  const lower = wilsonLowerBound(agree, n, z);
  return {
    status: n > 0 && lower >= floor ? "calibrated" : "uncalibrated",
    agree,
    n,
    rate: n ? agree / n : 0,
    lower,
    floor,
  };
}
