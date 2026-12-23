const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

// sample-size.mjs backs the calculations in skills/ab-testing/SKILL.md and
// skills/ab-testing/references/sample-size-guide.md. These tests run the shipped
// script the way the skill tells an agent to run it.
const script = path.resolve(__dirname, '../../skills/ab-testing/scripts/sample-size.mjs');

function run(...args) {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: 20000 });
  return { code: result.status, out: result.stdout, err: result.stderr };
}

function json(...args) {
  const result = run(...args);
  assert.equal(result.code, 0, result.err || result.out);
  return JSON.parse(result.out);
}

function fails(args, pattern) {
  const result = run(...args);
  assert.equal(result.code, 2, `expected exit 2, got ${result.code}:\n${result.out}${result.err}`);
  assert.match(result.err, pattern);
}

function close(actual, expected, tolerance, label = '') {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label} expected ${actual} within ${tolerance} of ${expected}`);
}

test('plan matches the sample size quick-reference tables (two sig figs)', () => {
  const table = [
    [0.05, 0.2, 8200],
    [0.03, 0.2, 14000],
    [0.10, 0.2, 3800],
    [0.05, 0.5, 1500],
    [0.01, 0.5, 7700],
    [0.20, 0.5, 290],
    [0.05, 1.0, 430],
  ];
  for (const [baseline, lift, expected] of table) {
    const result = json('plan', '--baseline', String(baseline), '--lift', String(lift));
    assert.ok(Math.abs(result.sample_per_variant - expected) / expected <= 0.02, `${baseline}/${lift}: got ${result.sample_per_variant}, table says ${expected}`);
    assert.equal(result.total_sample, result.sample_per_variant * 2);
  }
  const base = json('plan', '--baseline', '0.05', '--lift', '0.2');
  assert.equal(base.sample_per_variant, 8158);
  assert.equal(base.total_sample, 16316);
  assert.equal(base.absolute_lift, 0.01);
  assert.equal(base.variant_rate, 0.06);
  assert.equal(base.method.z_alpha, 1.96);
  assert.equal(base.method.z_beta, 0.8416);
  assert.equal(base.duration, null);
});

test('percent and proportion forms agree, and a 100% lift is accepted', () => {
  const proportion = json('plan', '--baseline', '0.05', '--lift', '0.2');
  const percent = json('plan', '--baseline', '5%', '--lift', '20%');
  assert.equal(percent.sample_per_variant, proportion.sample_per_variant);
  assert.equal(percent.absolute_lift, proportion.absolute_lift);
  assert.equal(percent.inputs.baseline, 0.05);
  assert.equal(percent.inputs.relative_lift, 0.2);

  const doubled = json('plan', '--baseline', '0.05', '--lift', '100%');
  assert.equal(doubled.variant_rate, 0.1);
  assert.equal(doubled.absolute_lift, 0.05);
  assert.equal(doubled.sample_per_variant, 435);
});

test('duration from a supplied per-variant sample matches the guide examples', () => {
  const full = json('plan', '--sample-per-variant', '2000', '--traffic', '1000', '--variants', '2');
  assert.equal(full.sample_per_variant, 2000);
  assert.equal(full.total_sample, 4000);
  assert.equal(full.duration.per_arm_daily_traffic, 500);
  assert.equal(full.duration.collection_days, 4);
  assert.equal(full.duration.min_days, 7);
  assert.equal(full.duration.recommended_days, 7);
  assert.match(full.duration.note, /under 7 days/);

  const halfExposed = json('plan', '--sample-per-variant', '2000', '--traffic', '1000', '--variants', '2', '--exposure', '50%');
  assert.equal(halfExposed.duration.daily_exposed, 500);
  assert.equal(halfExposed.duration.collection_days, 8);
  assert.equal(halfExposed.duration.recommended_days, 8);
  assert.match(halfExposed.duration.note, /under 14 days/);

  const noFloor = json('plan', '--sample-per-variant', '2000', '--traffic', '1000', '--variants', '2', '--min-days', '0');
  assert.equal(noFloor.duration.collection_days, 4);
  assert.equal(noFloor.duration.recommended_days, 4);

  const highFloor = json('plan', '--sample-per-variant', '2000', '--traffic', '1000', '--variants', '2', '--min-days', '14');
  assert.equal(highFloor.duration.recommended_days, 14);
});

test('computed duration accounts for traffic, variants and exposure', () => {
  const result = json('plan', '--baseline', '0.05', '--lift', '0.2', '--traffic', '2000');
  assert.equal(result.sample_per_variant, 8158);
  assert.equal(result.duration.daily_exposed, 2000);
  assert.equal(result.duration.per_arm_daily_traffic, 1000);
  assert.equal(result.duration.collection_days, 9); // ceil(16316 / 2000)
  assert.equal(result.duration.recommended_days, 9);
  assert.match(result.duration.note, /under 14 days/);

  const exposed = json('plan', '--baseline', '0.05', '--lift', '0.2', '--traffic', '2000', '--exposure', '0.5');
  assert.equal(exposed.duration.daily_exposed, 1000);
  assert.equal(exposed.duration.collection_days, 17); // ceil(16316 / 1000)

  const slow = json('plan', '--sample-per-variant', '100000', '--traffic', '1000', '--variants', '2');
  assert.equal(slow.duration.collection_days, 200);
  assert.match(slow.duration.note, /over 60 days/);

  const monthish = json('plan', '--sample-per-variant', '16000', '--traffic', '1000', '--variants', '2');
  assert.equal(monthish.duration.collection_days, 32);
  assert.match(monthish.duration.note, /over 30 days/);
});

test('more than two variants apply a Bonferroni correction across comparisons with control', () => {
  const two = json('plan', '--baseline', '0.05', '--lift', '0.2', '--variants', '2');
  assert.equal(two.method.alpha_adjusted, 0.05);
  assert.equal(two.method.multiple_comparison, 'none');

  const three = json('plan', '--baseline', '0.05', '--lift', '0.2', '--variants', '3');
  assert.equal(three.method.alpha_adjusted, 0.025);
  assert.match(three.method.multiple_comparison, /bonferroni across 2 comparisons against control/);
  assert.equal(three.sample_per_variant, 9880);
  assert.ok(three.sample_per_variant > two.sample_per_variant);

  const four = json('plan', '--baseline', '0.05', '--lift', '0.2', '--variants', '4');
  assert.equal(four.method.alpha_adjusted, 0.01666667);
  assert.equal(four.method.z_alpha, 2.394);
  assert.equal(four.sample_per_variant, 10882);
});

test('detect returns the smallest relative lift the fixed traffic budget can detect', () => {
  const result = json('detect', '--baseline', '0.05', '--traffic', '2000', '--days', '21');
  assert.equal(result.available.per_variant_sample, 21000);
  assert.equal(result.detectable, true);
  assert.equal(result.detectable_relative_lift, 0.122572);
  assert.equal(result.sample_per_variant_required, 21000);
  close(result.detectable_variant_rate, 0.056129, 1e-6);
  close(result.detectable_absolute_lift, 0.006129, 1e-6);

  const fits = json('plan', '--baseline', '0.05', '--lift', String(result.detectable_relative_lift));
  assert.ok(fits.sample_per_variant <= 21000, `required ${fits.sample_per_variant} should fit in 21000`);
  const smaller = json('plan', '--baseline', '0.05', '--lift', String(result.detectable_relative_lift * 0.9));
  assert.ok(smaller.sample_per_variant > 21000, `a smaller lift should need more than 21000, got ${smaller.sample_per_variant}`);

  const halfExposure = json('detect', '--baseline', '0.05', '--traffic', '2000', '--days', '21', '--exposure', '50%');
  assert.equal(halfExposure.available.per_variant_sample, 10500);
  assert.ok(halfExposure.detectable_relative_lift > result.detectable_relative_lift);

  const infeasible = json('detect', '--baseline', '0.5', '--traffic', '10', '--days', '1');
  assert.equal(infeasible.detectable, false);
  assert.equal(infeasible.detectable_relative_lift, null);
  assert.ok(infeasible.sample_per_variant_required > infeasible.available.per_variant_sample);
  assert.match(infeasible.note, /more sample per variant than this traffic provides/);
});

test('analyze reads a fixed-horizon two-proportion test with p-value and intervals', () => {
  const result = json(
    'analyze',
    '--control-visitors', '1000', '--control-conversions', '100',
    '--variant-visitors', '1000', '--variant-conversions', '130'
  );
  assert.equal(result.control.rate, 0.1);
  assert.equal(result.variant.rate, 0.13);
  assert.equal(result.absolute_lift, 0.03);
  assert.equal(result.relative_lift, 0.3);
  assert.equal(result.z, 2.1027);
  assert.equal(result.p_value, 0.035488);
  assert.equal(result.significant, true);
  assert.equal(result.confidence_level, 0.95);
  close(result.absolute_lift_ci.lower, 0.002068, 1e-6);
  close(result.absolute_lift_ci.upper, 0.057932, 1e-6);
  close(result.relative_lift_ci.lower, 0.016984, 1e-6);
  close(result.relative_lift_ci.upper, 0.661776, 1e-6);
  assert.match(result.note, /Fixed-horizon/);

  const strict = json(
    'analyze',
    '--control-visitors', '1000', '--control-conversions', '100',
    '--variant-visitors', '1000', '--variant-conversions', '130',
    '--alpha', '1%'
  );
  assert.equal(strict.sig ?? strict.significant, false);
  assert.equal(strict.confidence_level, 0.99);
  assert.ok(strict.absolute_lift_ci.lower < result.absolute_lift_ci.lower);
  assert.ok(strict.absolute_lift_ci.upper > result.absolute_lift_ci.upper);

  const flat = json(
    'analyze',
    '--control-visitors', '500', '--control-conversions', '50',
    '--variant-visitors', '500', '--variant-conversions', '55'
  );
  assert.equal(flat.significant, false);
  close(flat.p_value, 0.606009, 0.001);
  assert.ok(flat.absolute_lift_ci.lower < 0 && flat.absolute_lift_ci.upper > 0);
});

test('analyze handles zero conversions without dividing by zero', () => {
  const noControl = json(
    'analyze',
    '--control-visitors', '1000', '--control-conversions', '0',
    '--variant-visitors', '1000', '--variant-conversions', '30'
  );
  assert.equal(noControl.absolute_lift, 0.03);
  assert.equal(noControl.relative_lift, null);
  assert.equal(noControl.relative_lift_ci, null);
  assert.equal(noControl.significant, true);
  close(noControl.p_value, 0, 1e-6);
  close(noControl.absolute_lift_ci.lower, 0.019427, 1e-6);

  const bothZero = json(
    'analyze',
    '--control-visitors', '1000', '--control-conversions', '0',
    '--variant-visitors', '1000', '--variant-conversions', '0'
  );
  assert.equal(bothZero.z, 0);
  assert.equal(bothZero.p_value, 1);
  assert.equal(bothZero.significant, false);
  assert.deepEqual(bothZero.absolute_lift_ci, { lower: 0, upper: 0 });
});

test('supports --flag=value syntax', () => {
  const result = json('plan', '--baseline=0.05', '--lift=20%');
  assert.equal(result.sample_per_variant, 8158);
});

test('ambiguous bare values of 1 or more are rejected with a percent/proportion hint', () => {
  fails(['plan', '--baseline', '5', '--lift', '0.2'], /--baseline 5 is not a proportion between 0 and 1\. Write 5% for 5 percent or 0\.05 as a proportion\./);
  fails(['plan', '--baseline', '0.05', '--lift', '20'], /--lift 20 is not a proportion between 0 and 1\. Write 20% for 20 percent or 0\.2 as a proportion\./);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--power', '80'], /--power 80 is not a proportion/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--alpha', '5'], /--alpha 5 is not a proportion/);
  fails(['plan', '--sample-per-variant', '2000', '--traffic', '1000', '--exposure', '50'], /--exposure 50 is not a proportion/);
});

test('invalid inputs exit 2 with a clear message', () => {
  fails(['plan', '--lift', '0.2'], /--baseline is required/);
  fails(['plan', '--baseline', '0.05'], /--lift is required with --baseline/);
  fails(['plan', '--baseline', '0', '--lift', '0.2'], /--baseline must be in \(0, 1\)/);
  fails(['plan', '--baseline', '0.05', '--lift', '0'], /--lift must be in \(0, 1\]/);
  fails(['plan', '--baseline', '0.9', '--lift', '20%'], /baseline 0\.9 with lift 20% gives a variant rate of 1\.08, which must stay below 1/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--variants', '1'], /--variants must be between 2 and 20/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--variants', '21'], /--variants must be between 2 and 20/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--traffic', '0'], /--traffic must be greater than 0/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--exposure', '120%'], /--exposure must be in \(0, 1\]/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--alpha', '0'], /--alpha must be in \(0, 1\)/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--power', '1'], /--power 1 is not a proportion between 0 and 1/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--power', '0'], /--power must be in \(0, 1\)/);
  fails(['plan', '--sample-per-variant', '2000', '--traffic', '1000', '--min-days', '-1'], /--min-days must be at least 0/);
  fails(['plan', '--sample-per-variant', '0', '--traffic', '1000'], /--sample-per-variant must be greater than 0/);
  fails(['plan', '--sample-per-variant', '2000', '--baseline', '0.05', '--lift', '0.2'], /use either --sample-per-variant or --baseline with --lift, not both/);
  fails(['plan', '--baseline', '0.05', '--lift', '0.2', '--bogus', '1'], /unknown option: --bogus/);
  fails(['plan', '--baseline', '0.05', '--baseline', '0.06', '--lift', '0.2'], /--baseline was given more than once/);
  fails(['plan', '--baseline', '--lift', '0.2'], /--baseline needs a value/);
  fails(['detect', '--baseline', '0.05', '--traffic', '2000'], /--days is required/);
  fails(['detect', '--baseline', '0.05', '--traffic', '1', '--days', '1'], /gives no samples per variant/);
  fails(['analyze', '--control-visitors', '1000', '--control-conversions', '100', '--variant-visitors', '1000'], /--variant-conversions is required/);
  fails(['analyze', '--control-visitors', '1000', '--control-conversions', '1001', '--variant-visitors', '1000', '--variant-conversions', '10'], /--control-conversions \(1001\) cannot exceed --control-visitors \(1000\)/);
  fails(['analyze', '--control-visitors', '0', '--control-conversions', '0', '--variant-visitors', '1000', '--variant-conversions', '10'], /--control-visitors must be greater than 0, got 0/);
  fails(['analyze', '--control-visitors', '100.5', '--control-conversions', '10', '--variant-visitors', '1000', '--variant-conversions', '10'], /--control-visitors must be a whole number/);
  fails(['bogus'], /unknown command: bogus/);
});

test('no arguments exits 2 with usage; --help exits 0', () => {
  const noArgs = run();
  assert.equal(noArgs.code, 2);
  assert.match(noArgs.out, /^Usage:/);
  assert.match(noArgs.out, /plan --baseline/);

  const help = run('--help');
  assert.equal(help.code, 0);
  assert.match(help.out, /analyze --control-visitors/);

  const shortHelp = run('-h');
  assert.equal(shortHelp.code, 0);
});
