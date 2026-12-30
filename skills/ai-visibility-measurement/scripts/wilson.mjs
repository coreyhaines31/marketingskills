#!/usr/bin/env node
// Wilson score intervals for one or two proportions, with Newcombe's hybrid
// score interval for the difference and a two-sided two-proportion z test.
// No dependencies.
//
//   node scripts/wilson.mjs 3 5                 one sample
//   node scripts/wilson.mjs 62 200 71 200       two samples: difference and test
//   node scripts/wilson.mjs 3 5 --z 1.6449      a different confidence level
//
// The formulas are written out in references/sampling-and-intervals.md.

const args = process.argv.slice(2);
let z = 1.959963985;

const zFlag = args.indexOf("--z");
if (zFlag > -1) {
  z = Number(args[zFlag + 1]);
  if (!Number.isFinite(z) || z <= 0) fail("--z needs a positive number");
  args.splice(zFlag, 2);
}

if (args.length !== 2 && args.length !== 4) {
  console.log("Usage: node scripts/wilson.mjs <k> <n> [<k2> <n2>] [--z 1.96]");
  console.log("  k = runs where the code was present, n = completed runs");
  process.exit(0);
}

const nums = args.map(Number);
for (const v of nums) {
  if (!Number.isInteger(v) || v < 0) fail("counts must be whole numbers of zero or more");
}
const [k1, n1] = nums;
const twoSamples = nums.length === 4;
const [k2, n2] = twoSamples ? nums.slice(2) : [];

check(k1, n1);
if (twoSamples) check(k2, n2);

const a = sample(k1, n1);
if (!twoSamples) {
  console.log(`${k1}/${n1} = ${pct(a.p)}   ${label()} ${pct(a.lo)} to ${pct(a.hi)}   (Wilson, n=${n1})`);
  smallNote(n1);
  process.exit(0);
}

const b = sample(k2, n2);
console.log(`A: ${k1}/${n1} = ${pct(a.p)}   ${label()} ${pct(a.lo)} to ${pct(a.hi)}`);
console.log(`B: ${k2}/${n2} = ${pct(b.p)}   ${label()} ${pct(b.lo)} to ${pct(b.hi)}`);

const d = a.p - b.p;
const lo = d - Math.sqrt((a.p - a.lo) ** 2 + (b.hi - b.p) ** 2);
const hi = d + Math.sqrt((a.hi - a.p) ** 2 + (b.p - b.lo) ** 2);
console.log(`Difference (A - B): ${signed(d)} points   ${label()} ${signed(lo)} to ${signed(hi)} points   (Newcombe)`);

const pooled = (k1 + k2) / (n1 + n2);
const se = Math.sqrt(pooled * (1 - pooled) * (1 / n1 + 1 / n2));
if (se === 0) {
  console.log("Two-proportion test: not defined, both samples are all-or-nothing with the same rate");
} else {
  const zt = d / se;
  const p = 2 * (1 - phi(Math.abs(zt)));
  console.log(`Two-proportion test: z = ${zt.toFixed(2)}, p = ${p < 0.001 ? "< 0.001" : p.toFixed(3)}`);
}

smallNote(n1);
smallNote(n2);

function sample(k, n) {
  const p = k / n;
  const denom = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return { p, lo: Math.max(0, centre - half), hi: Math.min(1, centre + half) };
}

function check(k, n) {
  if (n === 0) fail("n must be at least 1: no completed runs, no rate");
  if (k > n) fail(`k (${k}) cannot be larger than n (${n})`);
}

function smallNote(n) {
  if (n < 10) {
    console.log(`  n=${n} is under 10: report the count, not the rate.`);
  }
}

function label() {
  const level = Math.round(1000 * erf(z / Math.SQRT2)) / 10;
  return `${Number.isInteger(level) ? level.toFixed(0) : level.toFixed(1)}% CI`;
}

function pct(x) {
  return `${(100 * x).toFixed(1)}%`;
}

function signed(x) {
  return `${x >= 0 ? "+" : ""}${(100 * x).toFixed(1)}`;
}

function phi(x) {
  return 0.5 * (1 + erf(x / Math.SQRT2));
}

// Abramowitz and Stegun 7.1.26, good to about 1.5e-7.
function erf(x) {
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-x * x);
  return sign * y;
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}
