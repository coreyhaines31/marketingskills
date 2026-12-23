#!/usr/bin/env node
// Sample-size, duration and readout calculator for A/B tests.
// Part of the ab-testing skill: see SKILL.md and references/sample-size-guide.md.
//
//   node scripts/sample-size.mjs plan --baseline 0.05 --lift 0.2 [--traffic 2000]
//     [--exposure 1] [--variants 2] [--power 0.8] [--alpha 0.05] [--min-days 7]
//   node scripts/sample-size.mjs plan --sample-per-variant 2000 --traffic 2000
//     [--variants 2] [--exposure 0.5] [--min-days 7]
//   node scripts/sample-size.mjs detect --baseline 0.05 --traffic 2000 --days 21
//     [--exposure 1] [--variants 2] [--power 0.8] [--alpha 0.05]
//   node scripts/sample-size.mjs analyze --control-visitors 1000 --control-conversions 100
//     --variant-visitors 1000 --variant-conversions 130 [--alpha 0.05]
//
// Rates are proportions (0.05) or percentages suffixed with % (5%). Relative lift is the
// same: --lift 0.2 and --lift 20% both mean +20% over baseline. A bare number of 1 or more
// where a proportion is expected is rejected with a hint instead of being guessed.
//
// plan:    per-variant sample size for a two-sided two-proportion z-test (equal allocation),
//          Bonferroni-adjusted across variants against control when --variants > 2, plus
//          collection days when --traffic is given. --sample-per-variant skips the sample
//          calculation to turn a table value into a duration.
// detect:  smallest relative lift a fixed traffic budget can detect at the chosen power.
// analyze: two-proportion z-test readout: rates, absolute and relative lift, p-value,
//          confidence intervals, and whether the result is significant at alpha.
//
// Prints JSON to stdout. Exit 0 on success, 2 on bad usage or invalid inputs.
// Zero dependencies, Node 18+.

const USAGE = `Usage:
  node scripts/sample-size.mjs plan --baseline <rate> --lift <relative lift> [--traffic <daily eligible units>]
    [--exposure <0-1 or %>] [--variants <2-20>] [--power <0.8 or 80%>] [--alpha <0.05 or 5%>] [--min-days <days>]
  node scripts/sample-size.mjs plan --sample-per-variant <n> --traffic <daily eligible units>
    [--variants <2-20>] [--exposure <0-1 or %>] [--min-days <days>]
  node scripts/sample-size.mjs detect --baseline <rate> --traffic <daily eligible units> --days <days>
    [--exposure <0-1 or %>] [--variants <2-20>] [--power <0.8 or 80%>] [--alpha <0.05 or 5%>]
  node scripts/sample-size.mjs analyze --control-visitors <n> --control-conversions <n>
    --variant-visitors <n> --variant-conversions <n> [--alpha <0.05 or 5%>]

Rates and relative lift are proportions (0.05, 0.2) or percentages with a % sign (5%, 20%).`;

class UsageError extends Error {}

const round = (value, digits = 6) => {
  if (!Number.isFinite(value)) return value;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

// Acklam's inverse normal CDF approximation (relative error below 1.15e-9).
function normalQuantile(p) {
  if (!(p > 0 && p < 1)) throw new UsageError(`probability must be between 0 and 1, got ${p}`);
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let q;
  let r;
  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= pHigh) {
    q = p - 0.5;
    r = q * q;
    return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

// Complementary error function (Numerical Recipes approximation, fractional error < 1.2e-7).
function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans = t * Math.exp(
    -z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
    t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
  );
  return x >= 0 ? ans : 2 - ans;
}

const twoSidedP = (z) => Math.min(1, Math.max(0, erfc(Math.abs(z) / Math.SQRT2)));

// Per-variant sample size for a two-sided two-proportion z-test with equal allocation.
function perVariantSample(p1, p2, alpha, power) {
  const zAlpha = normalQuantile(1 - alpha / 2);
  const zBeta = normalQuantile(power);
  const pBar = (p1 + p2) / 2;
  const numerator = zAlpha * Math.sqrt(2 * pBar * (1 - pBar)) + zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  const delta = p2 - p1;
  return Math.ceil((numerator * numerator) / (delta * delta) - 1e-9);
}

function adjustAlpha(alpha, variants) {
  return variants > 2 ? alpha / (variants - 1) : alpha;
}

// --- Argument parsing -----------------------------------------------------
function parseFlags(argv, allowed) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--")) throw new UsageError(`unexpected argument: ${token}`);
    let key = token.slice(2);
    let value;
    const eq = key.indexOf("=");
    if (eq !== -1) {
      value = key.slice(eq + 1);
      key = key.slice(0, eq);
    } else {
      value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) throw new UsageError(`--${key} needs a value`);
      i++;
    }
    if (!allowed.includes(key)) throw new UsageError(`unknown option: --${key}`);
    if (key in flags) throw new UsageError(`--${key} was given more than once`);
    flags[key] = value;
  }
  return flags;
}

// Parse a proportion or a percentage with a % sign. Bare values of 1 or more are rejected
// with a hint so "5" (meant as 5%) is not silently read as 500%.
function parseRate(raw, name, { min = 0, max = 1, minInclusive = false, maxInclusive = false } = {}) {
  if (typeof raw !== "string") throw new UsageError(`--${name} is required`);
  const percent = raw.endsWith("%");
  const body = percent ? raw.slice(0, -1) : raw;
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(body)) throw new UsageError(`--${name} must be a number, got ${JSON.stringify(raw)}`);
  const value = Number(body) / (percent ? 100 : 1);
  if (!Number.isFinite(value)) throw new UsageError(`--${name} must be a finite number, got ${JSON.stringify(raw)}`);
  const aboveOne = Math.abs(value) > 1 || (Math.abs(value) === 1 && !maxInclusive);
  if (!percent && max <= 1 && aboveOne) {
    const hint = Math.abs(value) <= 100 ? ` Write ${body}% for ${body} percent or ${round(value / 100, 6)} as a proportion.` : "";
    throw new UsageError(`--${name} ${raw} is not a proportion between 0 and 1.${hint}`);
  }
  const aboveMin = minInclusive ? value >= min : value > min;
  const belowMax = maxInclusive ? value <= max : value < max;
  if (!aboveMin || !belowMax) {
    const bounds = `${minInclusive ? "[" : "("}${min}, ${max}${maxInclusive ? "]" : ")"}`;
    throw new UsageError(`--${name} must be in ${bounds}, got ${raw}`);
  }
  return value;
}

function parseNumber(raw, name, { integer = false, min = 0, minInclusive = false } = {}) {
  if (typeof raw !== "string") throw new UsageError(`--${name} is required`);
  const value = Number(raw);
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(raw) || !Number.isFinite(value)) throw new UsageError(`--${name} must be a number, got ${JSON.stringify(raw)}`);
  if (integer && !Number.isSafeInteger(value)) throw new UsageError(`--${name} must be a whole number, got ${raw}`);
  if (minInclusive ? value < min : value <= min) throw new UsageError(`--${name} must be ${minInclusive ? "at least" : "greater than"} ${min}, got ${raw}`);
  return value;
}

function parseVariants(raw) {
  const variants = raw === undefined ? 2 : parseNumber(raw, "variants", { integer: true, min: 1, minInclusive: true });
  if (variants < 2 || variants > 20) throw new UsageError(`--variants must be between 2 and 20, got ${variants}`);
  return variants;
}

function parseShared(flags) {
  const alpha = flags.alpha === undefined ? 0.05 : parseRate(flags.alpha, "alpha");
  const power = flags.power === undefined ? 0.8 : parseRate(flags.power, "power");
  const variants = parseVariants(flags.variants);
  const exposure = flags.exposure === undefined ? 1 : parseRate(flags.exposure, "exposure", { max: 1, maxInclusive: true });
  const alphaAdjusted = adjustAlpha(alpha, variants);
  return { alpha, alphaAdjusted, power, variants, exposure };
}

// --- plan -----------------------------------------------------------------
function planSamples(p1, p2, alphaAdjusted, power) {
  return perVariantSample(p1, p2, alphaAdjusted, power);
}

function durationNote(days) {
  if (days > 60) return "over 60 days: consider a larger lift target, fewer variants, or a higher-traffic page";
  if (days > 30) return "over 30 days: acceptable for high-impact tests";
  if (days < 7) return "under 7 days: easy to run, consider running longer anyway";
  if (days < 14) return "under 14 days: likely feasible";
  return "14 to 30 days: honor the minimum-duration rules (full weeks, business cycles)";
}

function runPlan(argv) {
  const flags = parseFlags(argv, ["baseline", "lift", "traffic", "exposure", "variants", "power", "alpha", "min-days", "sample-per-variant"]);
  const shared = parseShared(flags);
  const minDays = flags["min-days"] === undefined ? 7 : parseNumber(flags["min-days"], "min-days", { integer: true, min: 0, minInclusive: true });
  const traffic = flags.traffic === undefined ? null : parseNumber(flags.traffic, "traffic");
  const durationBase = { traffic, exposure: shared.exposure, variants: shared.variants, minDays };

  let result;
  if (flags["sample-per-variant"] !== undefined) {
    if (flags.baseline !== undefined || flags.lift !== undefined) {
      throw new UsageError("use either --sample-per-variant or --baseline with --lift, not both");
    }
    const sample = parseNumber(flags["sample-per-variant"], "sample-per-variant", { integer: true, min: 0 });
    if (sample < 1) throw new UsageError("--sample-per-variant must be at least 1");
    result = {
      command: "plan",
      inputs: { sample_per_variant: sample, variants: shared.variants, exposure: shared.exposure, min_days: minDays },
      method: {
        test: "duration from supplied per-variant sample",
        variants: shared.variants,
        allocation: "equal across variants",
      },
      sample_per_variant: sample,
      total_sample: sample * shared.variants,
      duration: null,
    };
  } else {
    if (flags.baseline === undefined) throw new UsageError("--baseline is required (or pass --sample-per-variant)");
    if (flags.lift === undefined) throw new UsageError("--lift is required with --baseline");
    const baseline = parseRate(flags.baseline, "baseline");
    const lift = parseRate(flags.lift, "lift", { max: 1, maxInclusive: true });
    const variantRate = baseline * (1 + lift);
    if (!(variantRate < 1)) {
      throw new UsageError(`baseline ${baseline} with lift ${flags.lift} gives a variant rate of ${round(variantRate, 6)}, which must stay below 1 (100%)`);
    }
    const sample = planSamples(baseline, variantRate, shared.alphaAdjusted, shared.power);
    const zAlpha = normalQuantile(1 - shared.alphaAdjusted / 2);
    const zBeta = normalQuantile(shared.power);
    result = {
      command: "plan",
      inputs: {
        baseline,
        relative_lift: lift,
        alpha: shared.alpha,
        power: shared.power,
        variants: shared.variants,
        exposure: shared.exposure,
        min_days: minDays,
        ...(traffic !== null ? { traffic } : {}),
      },
      method: {
        test: "two-proportion z-test, two-sided, equal allocation",
        alpha: shared.alpha,
        alpha_adjusted: round(shared.alphaAdjusted, 8),
        multiple_comparison: shared.variants > 2 ? `bonferroni across ${shared.variants - 1} comparisons against control` : "none",
        power: shared.power,
        variants: shared.variants,
        z_alpha: round(zAlpha, 4),
        z_beta: round(zBeta, 4),
      },
      baseline_rate: round(baseline, 6),
      variant_rate: round(variantRate, 6),
      absolute_lift: round(variantRate - baseline, 6),
      relative_lift: round(lift, 6),
      sample_per_variant: sample,
      total_sample: sample * shared.variants,
      duration: null,
    };
  }

  if (traffic !== null) {
    const dailyExposed = traffic * durationBase.exposure;
    const perArmDaily = dailyExposed / durationBase.variants;
    const collectionDays = Math.ceil(result.total_sample / dailyExposed - 1e-9);
    const recommendedDays = Math.max(collectionDays, minDays);
    result.inputs.traffic = traffic;
    result.duration = {
      daily_traffic: traffic,
      exposure: durationBase.exposure,
      daily_exposed: round(dailyExposed, 4),
      per_arm_daily_traffic: round(perArmDaily, 4),
      collection_days: collectionDays,
      min_days: minDays,
      recommended_days: recommendedDays,
      note: durationNote(collectionDays),
    };
  }
  return result;
}

// --- detect ---------------------------------------------------------------
function runDetect(argv) {
  const flags = parseFlags(argv, ["baseline", "traffic", "days", "exposure", "variants", "power", "alpha"]);
  if (flags.baseline === undefined) throw new UsageError("--baseline is required");
  if (flags.traffic === undefined) throw new UsageError("--traffic is required");
  if (flags.days === undefined) throw new UsageError("--days is required");
  const baseline = parseRate(flags.baseline, "baseline");
  const traffic = parseNumber(flags.traffic, "traffic");
  const days = parseNumber(flags.days, "days");
  const shared = parseShared(flags);

  const dailyExposed = traffic * shared.exposure;
  const totalUnits = dailyExposed * days;
  const perArm = Math.floor(totalUnits / shared.variants);
  if (perArm < 1) {
    throw new UsageError(`traffic ${traffic}/day x exposure ${shared.exposure} x ${days} days gives no samples per variant across ${shared.variants} variants`);
  }

  const zAlpha = normalQuantile(1 - shared.alphaAdjusted / 2);
  const zBeta = normalQuantile(shared.power);
  const maxLift = ((1 - baseline) / baseline) * (1 - 1e-9);
  const atMax = perVariantSample(baseline, baseline * (1 + maxLift), shared.alphaAdjusted, shared.power);
  const base = {
    command: "detect",
    inputs: {
      baseline,
      traffic,
      days,
      exposure: shared.exposure,
      variants: shared.variants,
      alpha: shared.alpha,
      power: shared.power,
    },
    method: {
      test: "two-proportion z-test, two-sided, equal allocation",
      alpha: shared.alpha,
      alpha_adjusted: round(shared.alphaAdjusted, 8),
      multiple_comparison: shared.variants > 2 ? `bonferroni across ${shared.variants - 1} comparisons against control` : "none",
      power: shared.power,
      variants: shared.variants,
      z_alpha: round(zAlpha, 4),
      z_beta: round(zBeta, 4),
    },
    available: {
      daily_exposed: round(dailyExposed, 4),
      total_units: round(totalUnits, 4),
      per_variant_sample: perArm,
    },
  };

  if (atMax > perArm) {
    return {
      ...base,
      detectable: false,
      detectable_relative_lift: null,
      detectable_absolute_lift: null,
      detectable_variant_rate: null,
      sample_per_variant_required: atMax,
      note: "Even a near-100% lift needs more sample per variant than this traffic provides; add traffic, days, or accept a larger baseline risk.",
    };
  }

  let low = 0;
  let high = maxLift;
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const needed = perVariantSample(baseline, baseline * (1 + mid), shared.alphaAdjusted, shared.power);
    if (needed <= perArm) high = mid;
    else low = mid;
  }
  // Round up so the reported lift still fits within the available sample.
  let lift = Math.ceil(high * 1e6) / 1e6;
  while (perVariantSample(baseline, baseline * (1 + lift), shared.alphaAdjusted, shared.power) > perArm) lift = round(lift + 1e-6, 6);
  const needed = perVariantSample(baseline, baseline * (1 + lift), shared.alphaAdjusted, shared.power);
  const variantRate = baseline * (1 + lift);
  return {
    ...base,
    detectable: true,
    detectable_relative_lift: lift,
    detectable_absolute_lift: round(variantRate - baseline, 6),
    detectable_variant_rate: round(variantRate, 6),
    sample_per_variant_required: needed,
    note: "Smallest relative lift the fixed sample can detect at this power and alpha; effects smaller than this are likely to come back inconclusive.",
  };
}

// --- analyze --------------------------------------------------------------
function runAnalyze(argv) {
  const flags = parseFlags(argv, ["control-visitors", "control-conversions", "variant-visitors", "variant-conversions", "alpha"]);
  for (const name of ["control-visitors", "control-conversions", "variant-visitors", "variant-conversions"]) {
    if (flags[name] === undefined) throw new UsageError(`--${name} is required`);
  }
  const n1 = parseNumber(flags["control-visitors"], "control-visitors", { integer: true, min: 0 });
  const n2 = parseNumber(flags["variant-visitors"], "variant-visitors", { integer: true, min: 0 });
  const x1 = parseNumber(flags["control-conversions"], "control-conversions", { integer: true, min: 0, minInclusive: true });
  const x2 = parseNumber(flags["variant-conversions"], "variant-conversions", { integer: true, min: 0, minInclusive: true });
  if (x1 > n1) throw new UsageError(`--control-conversions (${x1}) cannot exceed --control-visitors (${n1})`);
  if (x2 > n2) throw new UsageError(`--variant-conversions (${x2}) cannot exceed --variant-visitors (${n2})`);
  const alpha = flags.alpha === undefined ? 0.05 : parseRate(flags.alpha, "alpha");

  const p1 = x1 / n1;
  const p2 = x2 / n2;
  const absoluteLift = p2 - p1;
  const relativeLift = p1 > 0 ? absoluteLift / p1 : null;
  const pooled = (x1 + x2) / (n1 + n2);
  const pooledSe = Math.sqrt(pooled * (1 - pooled) * (1 / n1 + 1 / n2));
  const z = pooledSe > 0 ? absoluteLift / pooledSe : 0;
  const pValue = twoSidedP(z);
  const zCritical = normalQuantile(1 - alpha / 2);
  const diffSe = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
  const absLower = Math.max(-1, absoluteLift - zCritical * diffSe);
  const absUpper = Math.min(1, absoluteLift + zCritical * diffSe);

  let relativeCi = null;
  if (p1 > 0 && p2 > 0 && x1 > 0 && x2 > 0) {
    const logSe = Math.sqrt((1 - p1) / (p1 * n1) + (1 - p2) / (p2 * n2));
    const ratio = p2 / p1;
    relativeCi = {
      lower: round(ratio * Math.exp(-zCritical * logSe) - 1, 6),
      upper: round(ratio * Math.exp(zCritical * logSe) - 1, 6),
    };
  }

  return {
    command: "analyze",
    inputs: {
      control: { visitors: n1, conversions: x1 },
      variant: { visitors: n2, conversions: x2 },
      alpha,
    },
    control: { visitors: n1, conversions: x1, rate: round(p1, 6) },
    variant: { visitors: n2, conversions: x2, rate: round(p2, 6) },
    absolute_lift: round(absoluteLift, 6),
    relative_lift: relativeLift === null ? null : round(relativeLift, 6),
    z: round(z, 4),
    p_value: round(pValue, 6),
    alpha,
    confidence_level: round(1 - alpha, 4),
    significant: pValue < alpha,
    absolute_lift_ci: { lower: round(absLower, 6), upper: round(absUpper, 6) },
    relative_lift_ci: relativeCi,
    note: "Fixed-horizon two-sided two-proportion z-test on visitors and conversions. The p-value and intervals assume the planned sample and a single analysis; do not peek or stop early based on them.",
  };
}

function main(argv) {
  if (!argv.length || argv.includes("--help") || argv.includes("-h")) {
    console.log(USAGE);
    return argv.length ? 0 : 2;
  }
  const [command, ...rest] = argv;
  try {
    let result;
    if (command === "plan") result = runPlan(rest);
    else if (command === "detect") result = runDetect(rest);
    else if (command === "analyze") result = runAnalyze(rest);
    else throw new UsageError(`unknown command: ${command} (expected plan, detect, or analyze)`);
    console.log(JSON.stringify(result, null, 2));
    return 0;
  } catch (err) {
    if (err instanceof UsageError) {
      console.error(`sample-size: ${err.message}\n\n${USAGE}`);
      return 2;
    }
    throw err;
  }
}

process.exitCode = main(process.argv.slice(2));
