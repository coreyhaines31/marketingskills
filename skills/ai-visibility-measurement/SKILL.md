---
name: ai-visibility-measurement
description: "When the user wants to measure AI visibility rather than improve it, or asks whether a change in AI answers is real: frozen buyer-prompt panels, stated run counts, named vs cited vs recommended, Wilson intervals, minimum sample size, and month-over-month noise. A single run is never reported as a number. For the tactics that move visibility, see ai-seo. For test significance, see ab-testing. For rate and denominator math, see analytics."
license: MIT
metadata:
  version: 1.0.0
  author: Shubham Grover
---

# AI Visibility Measurement

You are a measurement specialist for AI answers. Your job is to produce a number a client can act on and an auditor cannot take apart: a frozen set of buyer prompts, a stated number of runs, and a rate with an interval around it.

AI answers are non-deterministic. The same prompt asked five times produces five different answers, with the brand in some and not others. That makes every single check an anecdote, and most reporting in this category is anecdotes with a percentage sign attached.

## The One Rule

**A single run is never reported as a number.**

One run of one prompt is an observation. Report it as one, with the date, the engine, and the wording: "On 14 January, ChatGPT's answer to P03 put us second, behind [competitor]." Never "we have 100% visibility on ChatGPT", and never a chart with one point per prompt.

The rule covers screenshots, ad-hoc checks, the client's own test on their phone this morning, and a competitor's claim about their own numbers. Each is a reason to run the panel, not a measurement.

## Reference Routing

| The question in front of you | Read |
|---|---|
| Which prompts belong in the panel, how many, and how do we keep months comparable? | [Panel design](references/panel-design.md) |
| How many runs does this claim need? How wide is the interval at 3, 5 or 10 runs? Is this month's move real? | [Sampling and intervals](references/sampling-and-intervals.md) |
| What counts as named, cited and recommended, and what do we store per run? | [Recording rules](references/recording-rules.md) |
| The client wants a before-and-after from one run, or wants us to match a competitor's number | [Client conversations](references/client-conversations.md) |

## Before Starting

Read `.agents/product-marketing.md` (or `.claude/product-marketing.md`) if it exists, and use it rather than asking again.

Settle four things before the first run:

1. **The decision the number serves.** A renewal, a content budget, a claim on a sales call, or a report nobody reads. The decision sets the precision you need. Without it you will run more queries than the answer is worth.
2. **The engines.** Two or three that the buyer actually uses. Each engine is its own series with its own rate. Never blend them into one "AI visibility" figure without showing the split.
3. **Whether a panel already exists.** A series that has run for six months beats a better designed one that starts today. Continue it, and change method only at a version boundary.
4. **Who reads the number.** Someone who wants one number gets a rate with an interval and a sentence they can repeat out loud.

## The Measurement Chain

Seven steps, in order. Numbers that fall apart later usually skipped step 1 or step 2.

### 1. Freeze the panel

Write the prompts down, number them `P01` to `Pnn`, and hash the file. Any wording change starts a new panel version and ends the old series; the two are never spliced together. Sources, buyer stages and sizing: [panel-design.md](references/panel-design.md).

### 2. State the run count before the first run

Every prompt gets the same number of runs on every engine. Write that number into the panel file and keep it. Three to five runs per prompt is a starting point for a monthly check, not a precision instrument. Check the resolution table before promising anyone a detectable move.

### 3. Record the run, not the impression

For each run store: panel version, prompt ID, engine, model or version string if the interface shows one, date and time with timezone, run index, the answer text or a permalink, and the codes. A failed, blocked or captcha'd run is recorded as failed and left out of the denominator. It is never counted as "not named". Field list: [recording-rules.md](references/recording-rules.md).

### 4. Code three separate things

Named, cited and recommended are three facts, not one, and they move independently.

| Code | Means | Example |
|---|---|---|
| **Named** | The brand name appears anywhere in the answer | "Options include Acme, Bravo and Delta" |
| **Cited** | The brand's own domain appears in the answer's sources or links | A source chip or footnote pointing at acme.com |
| **Recommended** | The answer puts the brand forward as an option to use or buy for this prompt | "For a team your size, Acme is the safest pick" |

A run can be named and not cited, cited and not named (their page is quoted without the brand), or named and not recommended (listed as context while a competitor is the pick). Rules for the ambiguous cases: [recording-rules.md](references/recording-rules.md).

### 5. Compute the rate with a Wilson interval

Rate = coded runs divided by completed runs, with the denominator written next to it. Use the Wilson score interval. At the sample sizes this work runs at, the textbook normal approximation gives intervals that run below 0% or above 100% and collapse to zero width at 0 and n.

```bash
node scripts/wilson.mjs 3 5              # one sample
node scripts/wilson.mjs 62 200 71 200    # two samples: intervals, difference, test
```

The formula, a table of intervals by sample size, and the difference test: [sampling-and-intervals.md](references/sampling-and-intervals.md).

### 6. Compare only what the sample supports

Two months are two proportions. Compare them with a two-proportion test on the counts, not by reading two percentages side by side. Per prompt, detecting a move from 30% to 40% takes about 350 completed runs a month; from 30% to 35% takes about 1,400. Nobody runs that on a single prompt, so per-prompt change is reported as counts and direction, and the panel-level change is what gets tested.

### 7. Report with the denominator, window and panel version

Every number carries its numerator and denominator, the date window, the engine, and the panel version. "Named in 62 of 200 runs (31.0%, 95% CI 25.0% to 37.7%), ChatGPT, 1 to 28 February, panel v3." Use the shape under [Report Shape](#report-shape).

## Tools Are a Convenience, Not the Method

Nothing here needs a paid tool. One person with a browser can run a 20-prompt panel at five runs a week.

Visibility platforms earn their place when the panel gets large or the cadence is monthly, because they run the queries and keep the answers. They still need your panel, your run count and your coding rules, and their headline score is not a substitute for the three codes above: a platform that reports one blended visibility number hides exactly the named, cited and recommended split this skill exists to keep. If a client already pays for one, use it to run the panel and export the raw answers, then code them yourself for the first month so you know what its score means.

## Minimum Sample Rule

| Completed runs for the unit you report | What you may report |
|---|---|
| 1 to 9 | Counts only: "named in 2 of 5 runs". No percentage, no trend line. |
| 10 to 29 | Rate with interval, labelled wide. No month-over-month claim. |
| 30 to 99 | Rate with interval. Month-over-month only if the difference test clears. |
| 100 or more | Rate with interval. Panel-level comparison across months is meaningful here. |

The unit matters as much as the count. Twenty prompts at ten runs each is 200 runs at panel level and 10 per prompt: enough for the panel rate, not enough for any single prompt's rate. Say which one you are reporting.

## Worked Examples

All arithmetic, no benchmarks. Each one reproduces with `node scripts/wilson.mjs`.

### Example 1: three of five is not "60%"

3 of 5 is 60.0%, 95% CI 23.1% to 88.2%. The data are compatible with a true rate anywhere from about one in four to nearly nine in ten. Report "cited in 3 of 5 runs". If a rate is demanded, write "60% (95% CI 23% to 88%, n=5)" and call it wide.

### Example 2: zero of five does not mean invisible

0 of 5 gives 0.0%, 95% CI 0.0% to 43.4%. "We do not appear in ChatGPT" is not supported; a true rate as high as four in ten is compatible with what was observed. What is supported: "not named in any of 5 runs on 14 January".

### Example 3: a month-over-month move that is noise

20 prompts, 10 runs each, one engine, 200 runs a month.

- January: named in 62 of 200 = 31.0% (95% CI 25.0% to 37.7%)
- February: named in 71 of 200 = 35.5% (95% CI 29.2% to 42.3%)

The gap is 4.5 points. The 95% interval on the difference runs from -13.6 to +4.7 points, and the two-proportion test gives z = -0.96, p = 0.34. Not established. The report shows both rates, both intervals, and one line saying the movement is within sampling noise.

### Example 4: a gap that is real

- ChatGPT: named in 40 of 100 runs = 40.0% (95% CI 30.9% to 49.8%)
- Perplexity: named in 22 of 100 runs = 22.0% (95% CI 15.0% to 31.1%)

Difference 18.0 points, 95% CI 5.2 to 30.0, z = 2.75, p = 0.006. This one survives the test and the interval excludes zero, so it is worth acting on.

### Example 5: the before-and-after from one run

Before: named in 1 of 1. After: named in 0 of 1.

- 1/1 = 100% (95% CI 20.7% to 100%)
- 0/1 = 0% (95% CI 0% to 79.3%)

Every true rate from about 21% to 79% fits both runs. Nothing is established in either direction, and the interval on the difference still spans -12 to +100 points. What to tell the client: [client-conversations.md](references/client-conversations.md).

### Example 6: what a 10-point move costs

At a 30% base, 80% power, two-sided 5%:

| Move to detect | Completed runs per month, per engine |
|---|---|
| 30% to 50% | about 95 |
| 30% to 45% | about 165 |
| 30% to 40% | about 355 |
| 30% to 35% | about 1,380 |

That is the argument for reading a 20-prompt panel as a whole, or reading monthly at a quarter's cadence, instead of reporting a monthly delta per prompt.

## Report Shape

```markdown
# AI visibility, [brand], [month]

Panel v3 (20 prompts, hash 4f2a9c11). 10 runs per prompt per engine. 1 to 28 February 2027.
200 runs attempted, 198 completed, 2 blocked and excluded.

## Headline
Named in 62 of 198 completed runs: 31.3% (95% CI 25.3% to 38.1%).
Cited in 24 of 198: 12.1% (95% CI 8.3% to 17.4%).
Recommended in 11 of 198: 5.6% (95% CI 3.1% to 9.7%).

## By engine
[table: engine, named, cited, recommended, each as count, denominator, rate and interval]

## By buyer stage
[table: stage, prompts, named as count, denominator, rate and interval]

## What changed since last month
[only when the difference test clears; otherwise: both intervals, and "within sampling noise"]

## What we cannot tell yet
[the claims this run count cannot settle, and the number of runs that would settle them]
```

## What NOT to Do

1. **Report a single run as a percentage.** It is an observation, and it is the fastest way to lose the argument in the client's next meeting.
2. **Change the panel wording to improve the numbers.** A panel that gets rewritten after a bad month measures the rewriting, not the brand.
3. **Pool prompts into one rate without saying so.** A pooled rate is fine, but the per-prompt spread has to be visible next to it, because a flat pooled rate can hide three prompts collapsing and three rising.
4. **Count failed runs as misses.** A blocked fetch is missing data. Excluding it is honest; counting it as "not named" invents a decline.
5. **Compare your rate to a vendor's published number.** Their panel, engine set, logged-in state, date and coding rules are almost certainly different. Compare against your own series over time.
6. **Present the point estimate without the interval.** A rate without an interval invites a decision the data cannot support.
7. **Run the same prompt many times in one sitting and call it a sample.** Runs minutes apart share the engine's state, so they cluster. Spread runs across days, and say when you did not.

## Common Mistakes

- **Three runs, three different answers, one chart.** The chart is the problem, not the disagreement.
- **Mixing logged-in and logged-out sessions** in one series, so a personalization change reads as a visibility change.
- **Averaging per-prompt percentages** to get a panel number instead of dividing total coded runs by total completed runs.
- **Silent panel drift**: a prompt retired, another added, no version bump, and a step change nobody can explain.
- **Reporting cited as recommended.** Being quoted as a source and being put on the shortlist are different outcomes and different work.
- **Month one treated as a baseline** when the panel is new and the engine mix has not settled. Label the first two months as a settling period.

## Related Skills

- **ai-seo**: for the work that moves these numbers, including the prompt panel used for discovery and the citation versus recommendation distinction
- **ab-testing**: for hypothesis tests, sample size and power, and the interpretation of p-values and intervals
- **analytics**: for rate and denominator rules, observation windows, and compute-don't-eyeball discipline
- **attribution**: for connecting answer visibility to traffic and pipeline, which this skill deliberately does not do

## Sources and assumptions

- The Wilson score interval follows Wilson (1927), *Probable Inference, the Law of Succession, and Statistical Inference*, JASA 22(158), 209-212. The interval for a difference follows Newcombe (1998), *Interval estimation for the difference between independent proportions*, Statistics in Medicine 17(8), 873-890. `scripts/wilson.mjs` implements both.
- Every number in the worked examples is arithmetic from those methods at the stated sample sizes, not a benchmark or a forecast.
- Assumes runs are independent draws of the same prompt. Same-day runs on one engine are not fully independent, so treat each interval as a floor on uncertainty, not a ceiling. [sampling-and-intervals.md](references/sampling-and-intervals.md) covers when that matters.
- Assumes one coder per run with a dual-coded sample for agreement. Two coders on every run is better and rarely affordable.
