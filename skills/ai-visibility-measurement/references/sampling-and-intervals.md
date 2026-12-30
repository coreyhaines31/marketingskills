# Sampling and Intervals

AI answers vary run to run. A rate built on a handful of runs is a point estimate with a wide shadow behind it, and this file is how to put the shadow on the page.

## Why a rate needs an interval

"Named in 3 of 5 runs" and "named in 60% of runs" are the same arithmetic and very different claims. The first is a fact about five runs. The second is a guess about a population of runs, and the interval is the honest width of that guess: 23.1% to 88.2%.

Two consequences follow, and they drive everything else in this skill:

1. Below about 10 completed runs, the interval is wider than any decision could survive, so report the count.
2. Two months only differ when the data says the difference is bigger than the noise, which needs a test, not a comparison of two percentages.

## The Wilson score interval

For `k` coded runs out of `n` completed runs, with `p = k/n` and `z = 1.96` for 95%:

```
centre = (p + z²/(2n)) / (1 + z²/n)
half   = z · √( p(1-p)/n + z²/(4n²) ) / (1 + z²/n)
interval = centre ± half, clipped to [0, 1]
```

Worked through for 3 of 5:

```
p = 0.6, n = 5, z = 1.96, z² = 3.8416
1 + z²/n            = 1.76832
centre              = (0.6 + 0.38416) / 1.76832 = 0.55657
inside the root     = 0.6 × 0.4 / 5 + 3.8416 / 100 = 0.048 + 0.038416 = 0.086416
half                = 1.96 × 0.293965 / 1.76832 = 0.32583
interval            = 0.55657 ± 0.32583 = 0.23074 to 0.88240
```

So 23.1% to 88.2%, which is the number quoted in the skill's first example.

**Why not `p ± 1.96·√(p(1-p)/n)`.** The normal approximation gives 0% to 120% at small n, and gives a zero-width interval at 0 of n and at n of n, which is exactly where the interesting cases sit. The Wilson interval stays inside 0 to 100 and keeps a sensible width at the edges. Clopper-Pearson is the conservative alternative; it is wider and harder to explain, so use Wilson and say so.

## Using the script

```bash
node scripts/wilson.mjs 3 5                  # one sample
node scripts/wilson.mjs 62 200 71 200        # two samples: intervals, difference, test
node scripts/wilson.mjs 3 5 --z 1.6449       # 90% interval
```

The script prints the count, the rate, the interval, and for two samples the difference with its Newcombe interval and a two-sided two-proportion test. It prints a warning when `n` is under 10, because that is the point where the count should be reported instead of the rate.

## Intervals at small n

95% Wilson intervals, as percentages. Read a row as "if you saw this count, the true rate could be anywhere in this range".

| k | n=5 | n=10 | n=20 |
|---|---|---|---|
| 0 | 0 to 43 | 0 to 28 | 0 to 16 |
| 1 | 4 to 62 | 2 to 40 | 1 to 24 |
| 2 | 12 to 77 | 6 to 51 | 3 to 30 |
| 3 | 23 to 88 | 11 to 60 | 5 to 36 |
| 4 | 38 to 96 | 17 to 69 | 8 to 42 |
| 5 | 57 to 100 | 24 to 76 | 11 to 47 |
| 6 | | 31 to 83 | 15 to 52 |
| 7 | | 40 to 89 | 18 to 57 |
| 8 | | 49 to 94 | 22 to 61 |
| 9 | | 60 to 98 | 26 to 66 |
| 10 | | 72 to 100 | 30 to 70 |
| 12 | | | 39 to 78 |
| 15 | | | 53 to 89 |
| 20 | | | 84 to 100 |

The table is abridged; `node scripts/wilson.mjs <k> <n>` covers every case. Two rows are worth memorising. At n=10, 5 of 10 spans 24% to 76%: a "50%" from ten runs is compatible with one in four and with three in four. At n=20, 0 of 20 spans 0% to 16%, which is the first sample size where "we are not being named" starts to be a finding rather than an absence of evidence.

## What resolution a sample buys

Interval width at a 30% base, which is where most brands sit on a broad panel:

| Completed runs | Count | Rate | 95% interval | Width |
|---|---|---|---|---|
| 10 | 3 | 30.0% | 10.8% to 60.3% | 49.5 points |
| 20 | 6 | 30.0% | 14.5% to 51.9% | 37.3 points |
| 30 | 9 | 30.0% | 16.7% to 47.9% | 31.2 points |
| 50 | 15 | 30.0% | 19.1% to 43.8% | 24.6 points |
| 100 | 30 | 30.0% | 21.9% to 39.6% | 17.7 points |
| 200 | 60 | 30.0% | 24.1% to 36.7% | 12.6 points |
| 300 | 90 | 30.0% | 25.1% to 35.4% | 10.3 points |
| 400 | 120 | 30.0% | 25.7% to 34.7% | 8.9 points |

Even 400 runs leaves an interval about 9 points wide. Any promise of a 5-point improvement needs far more runs than a monthly panel will ever have, which is why the recommendation is usually to change the question: a bigger move, a longer cadence, or a decision that tolerates the width.

## How many runs to detect a change

Completed runs per arm for 80% power, two-sided 5%:

| From | To | Runs per arm |
|---|---|---|
| 10% | 20% | about 200 |
| 20% | 30% | about 295 |
| 30% | 35% | about 1,380 |
| 30% | 40% | about 355 |
| 30% | 45% | about 165 |
| 30% | 50% | about 95 |
| 40% | 50% | about 390 |
| 50% | 60% | about 390 |

Read the 30% to 35% row when someone asks for monthly reporting on a per-prompt basis. It is not an argument against measuring; it is the argument for testing at panel level and reading the per-prompt numbers as counts.

## Comparing two samples

Two months, two engines, or two panels are two proportions. Use the counts, not the rates.

**Test.** Pool the counts under the null, then:

```
p̂ = (k₁ + k₂) / (n₁ + n₂)
SE = √( p̂(1-p̂)(1/n₁ + 1/n₂) )
z  = (p₁ - p₂) / SE
```

`scripts/wilson.mjs 62 200 71 200` prints z and the two-sided p.

**Interval on the difference.** Newcombe's hybrid score method, which behaves at the edges where this work lives:

```
lower = (p₁ - p₂) - √( (p₁ - l₁)² + (u₂ - p₂)² )
upper = (p₁ - p₂) + √( (u₁ - p₁)² + (p₂ - l₂)² )
```

where `(l₁,u₁)` and `(l₂,u₂)` are the Wilson intervals for each sample.

**Overlapping intervals.** Two overlapping Wilson intervals do not prove there is no difference; that is a common misreading. Non-overlapping intervals are a conservative screen: when they do not overlap, the difference is certainly worth testing. The reverse does not hold, so when it matters, run the test on the counts.

Worked, from the skill's examples:

```
62/200 vs 71/200   difference -4.5 points, 95% CI -13.6 to +4.7, z = -0.96, p = 0.34
40/100 vs 22/100   difference +18.0 points, 95% CI +5.2 to +30.0, z = 2.75, p = 0.006
1/1   vs 0/1       difference +100 points, 95% CI -12.2 to +100, z = 1.41, p = 0.16
```

The first is the normal state of a monthly panel: a 4.5-point move that could be a 14-point drop or a 5-point gain. The second is a real gap between engines. The third is why one run is never a number, even when the naive reading is 100% to 0%.

## Independence, and why the interval is a floor

The Wilson interval assumes independent runs. Runs of the same prompt on the same engine, minutes apart, are not independent: they share the model version, the retrieval index, the session, and often the cached context. That makes the real uncertainty **larger** than the interval shown, not smaller.

Practical rules:

- Spread the runs for a prompt across days where the cadence allows it.
- Do not treat ten runs in one sitting as ten independent samples; note the sitting count in the runs file.
- When two months show a difference that only just clears the test, and the runs were batched into one day each, say so before anyone builds a plan on it.
- If per-prompt variation across days looks far wider than the intervals suggest, you have clustering, and the panel-level rate is the honest unit.

## Reporting the arithmetic

Every reported rate shows `k/n`, the rate to one decimal, the interval, the engine, the window and the panel version. Any rate in a slide that cannot be traced back to a row in the runs file is a rate that will eventually be taken apart in a meeting, and the person taking it apart will be right.
