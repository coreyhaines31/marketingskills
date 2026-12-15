# Pipeline & Funnel Math

Load this when the user asks how much pipeline or how many leads they need, whether their coverage is enough, why conversion rates disagree between reports, or what marketing-sourced pipeline is worth. It covers planning backward from a bookings target, measuring stage conversion honestly, velocity, coverage, and the CRM data to pull. For which touch deserves credit, see the **attribution** skill. For CAC payback, see the **ads** skill's payback reference.

## Plan Backward From the Target

Start from bookings and divide by each conversion rate, top to bottom of the funnel in reverse. Use rates from your own matured cohorts (see the next section), not benchmarks.

```
Wins needed        = bookings target ÷ average deal size
Opportunities      = wins ÷ opportunity win rate
SQLs               = opportunities ÷ SQL-to-opportunity rate
MQLs               = SQLs ÷ MQL-to-SQL rate
Leads              = MQLs ÷ lead-to-MQL rate
Pipeline value     = opportunities × average deal size
```

### Worked example

New-business target next quarter: **$1,200,000**. Trailing four quarters: average closed-won deal **$30,000**, opportunity win rate **25%**, SQL→opportunity **60%**, MQL→SQL **35%**, lead→MQL **10%**.

| Step | Calculation | Result |
|------|-------------|--------|
| Wins | 1,200,000 ÷ 30,000 | 40 |
| Opportunities | 40 ÷ 0.25 | 160 |
| SQLs | 160 ÷ 0.60 | 266.7 → **267** |
| MQLs | 266.7 ÷ 0.35 | 761.9 → **762** |
| Leads | 761.9 ÷ 0.10 | 7,619.05 → **7,620** |
| Pipeline value | 160 × 30,000 | **$4,800,000** (4.0× target) |

- **Carry unrounded values down the chain and round up only at the end.** Rounding up at every step gives 267 → 763 → 7,630 leads; the drift grows with each stage.
- **Shift by cycle length.** If the median opportunity takes 90 days to close, the 160 opportunities must be *created* roughly one cycle before the quarter they close in. A plan that generates them inside the quarter misses it.
- **Split by source before handing out targets.** If marketing historically sources 60% of opportunities, marketing's share is 96 opportunities ($2.88M of pipeline), not all 160. Use the same source definition you use in reporting (see "Sourced vs. Influenced" below).
- **Segment when deal size or win rate differs by more than a little.** One blended chain for SMB and enterprise hides the fact that one segment may need 3× the leads per dollar. Run the chain per segment and add the results.

## Measure Conversion by Cohort, Not by Period

A **period ratio** divides this quarter's SQLs by this quarter's MQLs. The SQLs often came from last quarter's MQLs, so the ratio mixes two populations and swings with volume changes.

A **cohort rate** follows one group: of the MQLs created in Q1, how many reached SQL within a fixed window (say 60 days)?

| Method | Numbers | Rate |
|--------|---------|------|
| Period ratio | 150 SQLs in Q2 ÷ 400 MQLs in Q2 | 37.5% |
| Cohort rate | 133 of 380 Q1 MQLs reached SQL within 60 days | 35.0% |

Use cohort rates for planning. Rules that keep them honest:

- **Only use matured cohorts.** A cohort whose window has not closed is still converting. Show it as pending, not as a low rate.
- **Count "ever reached," not current stage.** A deal now closed-lost still passed through SQL and opportunity. Counting current stage undercounts every upstream conversion.
- **Set one rule for skipped stages.** An opportunity created straight from a demo request skipped MQL. Decide once whether it counts in the MQL denominator, write it down, and apply it to every cohort.
- **Fix the window per stage.** Use a window around the 80th-90th percentile of observed time between the two stages, so slow converters are counted without waiting forever.
- **Report counts with rates.** 3 of 8 is not a reliable 37.5%. Below roughly 30 entrants per cohort, pool quarters or segments before planning on the rate.

## Pipeline Velocity

```
Velocity (per day) = (open opportunities × win rate × average deal size) ÷ average cycle length in days
```

120 open opportunities × 0.25 × $30,000 ÷ 90 days = **$10,000 per day**.

Velocity is a **diagnostic for which lever to pull**, not a forecast:

- Each numerator term moves velocity proportionally: a 10% better win rate is +10%.
- Cycle length is in the denominator: cutting 90 days to 81 (−10%) raises velocity by **11.1%**, slightly more than a 10% numerator gain.
- It mixes a snapshot (open opportunities) with historical rates. $10,000 × 90 = $900,000 does not mean $900,000 will close next quarter; use the coverage check below for that.
- Compute it per segment. A blended figure with a few large enterprise deals tells an SMB team little.

## Coverage: Weight by Stage, Then Compare

"3-4× coverage" is a shortcut. The coverage you need is **1 ÷ the win rate of the pipeline you are counting**: at a 25% win rate you need 4×; at 40% you need 2.5×.

Check a quarter in three steps:

1. **Count only pipeline that can close this quarter**: close date inside the period, not closed, and past your first qualified stage.
2. **Weight each stage by its historical in-quarter win rate**: of deals that sat in that stage with a close date in the quarter, what share closed-won *in that quarter*? Slipped deals count as not won.
3. **Compare expected value with the remaining target.**

### Worked example

Quarter target $1,200,000; already closed-won $300,000; remaining **$900,000**.

| Stage | Open amount | In-quarter win rate | Expected |
|-------|-------------|---------------------|----------|
| Discovery | $1,000,000 | 15% | $150,000 |
| Proposal | $800,000 | 40% | $320,000 |
| Negotiation | $500,000 | 70% | $350,000 |
| **Total** | **$2,300,000** | | **$820,000** |

Raw coverage is 2,300,000 ÷ 900,000 = **2.56×**, which looks thin but close. Expected value is **$820,000**, an **$80,000 gap**. Closing it with new Discovery-stage pipeline at 15% would take about $533,000 created *and* closed in-quarter, which is unlikely for a 90-day cycle. The decision is to pull in late-stage deals or reset the forecast, not to ask marketing for more top-of-funnel this quarter.

## Sourced vs. Influenced Pipeline

Agree on these definitions before reporting marketing's contribution:

| Term | Definition | Adds up to total pipeline? |
|------|------------|---------------------------|
| **Sourced** | One source per opportunity, set from a locked field at creation (e.g., the original source of the account or primary contact before the opportunity existed) | Yes, every opportunity counted once |
| **Influenced** | Opportunity had at least one marketing touch in a defined window before creation or close | No, the same deal counts for every channel that touched it |

- **Lock the sourced field.** If reps can overwrite source after creation, sourced pipeline drifts toward whoever edits last.
- **Never sum influenced pipeline across channels** and compare it to total pipeline. It will exceed 100% by design.
- **Report "unknown" as its own row.** Spreading unknown-source deals proportionally across channels hides a tracking problem.
- **Sourced is not incremental.** A deal marketing sourced might have arrived anyway. For whether a channel caused pipeline, use a holdout or incrementality test (see the **attribution** skill).

## What to Pull From the CRM

| Need | HubSpot | Salesforce |
|------|---------|------------|
| Opportunity cohort | Deals: Create date, Close date, Amount, Deal stage, Pipeline | `Opportunity`: `CreatedDate`, `CloseDate`, `Amount`, `StageName`, `IsClosed`, `IsWon` |
| Stage entry dates | `hs_v2_date_entered_{stage_id}` on deals and contacts | `OpportunityHistory` (changes to Stage, Amount, Probability, Close Date) |
| Lead → opportunity link | Contact lifecycle stage entry dates plus deal associations | `Lead`: `IsConverted`, `ConvertedDate`, `ConvertedOpportunityId` |
| Source | Original source on contact/company, copied to a locked deal property by your own workflow at creation | `Opportunity.LeadSource` or a locked custom source field |

- HubSpot's v2 stage-entry properties do not fill in a date for a skipped stage, so a blank entry date can mean "skipped," not "never reached." Apply your skipped-stage rule explicitly.
- Check the earliest date each history source is reliable (for example, when field history tracking was turned on) and do not compute cohorts before it.
- Exclude test and internal accounts the same way as the pipeline metrics section in the main skill.
- Pull closed-lost and disqualified records too. Analysing only won deals inflates every rate.

Field references: [Salesforce Opportunity](https://developer.salesforce.com/docs/platform/object-reference/references/standard-objects/object-opportunity.html), [OpportunityHistory](https://developer.salesforce.com/docs/platform/object-reference/references/standard-objects/object-opportunityhistory.html), [Lead](https://developer.salesforce.com/docs/platform/object-reference/references/standard-objects/object-lead.html); [HubSpot v2 stage properties announcement](https://community.hubspot.com/t/upcoming-sunset-of-legacy-stage-calculated-properties-for-contacts-and-deals/114378).

## Common Failure Modes

- **Planning on benchmarks.** Industry ranges are for sanity checks; plans use your matured cohorts.
- **Period ratios in the plan.** They swing with volume and mix two cohorts.
- **One blended funnel** across segments with very different deal sizes or cycles.
- **Ignoring lag.** Pipeline created this quarter mostly closes next quarter at a 90-day cycle.
- **Flat coverage rules.** 3× is too little at a 20% win rate and too much at 50%.
- **Counting slipped deals as open wins.** Push history is part of the in-quarter win rate.
- **Influenced pipeline presented as sourced**, or summed across channels.

## Output

When asked for pipeline math, deliver: the inputs used and their source cohorts (with counts), the backward chain per segment, the timing shift, a stage-weighted coverage table for the current quarter, and the single decision it points to. Flag any rate based on an immature or small cohort.
