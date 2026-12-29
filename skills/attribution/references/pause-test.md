# Small-Budget Ads Pause Test (Phone & CRM Log)

A full geo holdout (GeoLift) or platform experiment (ghost ads/PSAs) requires significant ad spend, multiple geographic markets, or thousands of monthly conversions. When working with small-budget ad accounts, local service businesses, B2B niches, or single-location operations, those methods are out of reach.

A **small-budget pause test** (on/off pulse) is the simplest incrementality check available: temporarily pause an ad channel or campaign and track total lead volume—phone calls, CRM submissions, and form leads—before, during, and after the pause.

---

## When to use a pause test vs. geo holdout vs. platform experiment

| Method | Best for | Pros | Cons / Watch-outs |
|---|---|---|---|
| **Small-Budget Pause Test (On/Off)** | Small budgets ($500–$5,000/mo), single region/location, low conversion volume | Zero tooling required; works across offline phone logs & CRM; fast setup | Vulnerable to time-series confounders (seasonality, holidays, promo launches, competitor moves) |
| **Geo Holdout / GeoLift** | Mid-to-large budgets, multi-region footprint | Controls for overall market trends and time-series noise | Needs comparable control regions; higher spend and longer run time |
| **Platform Experiment / Ghost Ads** | In-platform ad optimization (Meta, Google Ads) at scale | Isolates ad exposure at the user/auction level | Restricted to digital touches inside that platform; misses phone calls & offline CRM leads |

---

## Brand search pause test vs. channel acquisition pause test

Do not confuse a general channel acquisition pause test with a **brand search pause test**:

- **Brand Bidding Pause Test:** Measures whether paid brand ads are cannibalizing organic search clicks you would have received for free. Governed by rules in [`google-search-playbook.md`](../../ads/references/google-search-playbook.md).
- **Small-Budget Acquisition Pause Test:** Measures whether non-brand paid channels (e.g. Meta ads, local Google search, paid social) generate net new inquiries (phone calls, web forms, CRM leads) or if those leads merely migrate to direct/organic channels when ads are paused.

---

## On/Off worksheet & logging template

To run a pause test honestly, you must establish baseline volume before turning ads off, capture all lead sources during the pause, and observe recovery after resuming spend.

### Recommended test schedule
- **Phase 1: Pre-Pause Baseline (2–4 weeks):** Normal ad spend active. Also pull weekly totals for the trailing 6–8 weeks from the phone log and CRM. They show how much the account moves in a normal week, which the result is read against.
- **Phase 2: Pause Window (2–4 weeks):** Ad campaign/channel completely paused ($0 spend).
- **Phase 3: Post-Pause / Recovery (2–4 weeks):** Normal ad spend resumed.

### Logging worksheet

Record weekly entries combining paid ad platform counts with offline phone logs and CRM submissions:

| Week | Phase | Ad Spend | Platform Leads | Phone Call Log Leads | CRM Form Inquiries | **Total Leads (Phone + CRM)** | Notes / External Factors |
|---|---|---|---|---|---|---|---|
| Week 1 | Pre-Pause Baseline | $1,000 | 12 | 8 | 15 | **23** | Standard week |
| Week 2 | Pre-Pause Baseline | $1,000 | 14 | 10 | 14 | **24** | Standard week |
| Week 3 | Pre-Pause Baseline | $1,000 | 11 | 9 | 16 | **25** | Standard week |
| Week 4 | Pause Window | $0 | 0 | 5 | 8 | **13** | Ads paused Monday 9 AM |
| Week 5 | Pause Window | $0 | 0 | 4 | 7 | **11** | Full pause week |
| Week 6 | Post-Pause Recovery | $1,000 | 10 | 8 | 14 | **22** | Ads turned back on |
| Week 7 | Post-Pause Recovery | $1,000 | 13 | 9 | 15 | **24** | Full recovery week |

### Field log guidance
1. **Phone Call Tracking:** Ensure inbound phone calls (receptionist log, call-tracking software, or manual phone log) are logged daily. Many small-budget buyers call directly after seeing an ad rather than filling out a web form.
2. **CRM Lead Inquiries:** Count real, deduplicated lead records created in the CRM (ignoring platform-reported lead form numbers if they don't reach the CRM).

---

## How to read the result honestly

Refer to [`measurement-paradigms.md`](measurement-paradigms.md) for the statistical principles behind incrementality. When reading a pause test:

### 1. Calculate Incremental Leads and Incremental CPL
- **Baseline Average Weekly Total Leads:** Average of pre-pause weeks (e.g., (23 + 24 + 25) / 3 = 24 leads/week).
- **Pause Average Weekly Total Leads:** Average of full pause weeks (e.g., (13 + 11) / 2 = 12 leads/week).
- **Incremental Weekly Leads:** Baseline Average - Pause Average (24 - 12 = 12 incremental leads/week).
- **Incremental Cost Per Lead (CPL):** Weekly Baseline Ad Spend / Incremental Weekly Leads ($1,000 / 12 = $83.33 per incremental lead).

Compare Incremental CPL against your target CPL/CPA. If the platform reported a CPL of $40 but your true Incremental CPL is $83.33, the platform was taking partial credit for organic or word-of-mouth demand.

### 2. Accounting for Lag and Confounders
- **Lag / Carryover Effect:** In sales cycles that span several days or weeks, leads received in Week 1 of the pause may stem from ad clicks in Week 3 or 4 of the baseline. Treat Week 1 of the pause as a transition period and weigh Week 2 of the pause more heavily.
- **Seasonality & External Shifts:** Did a competitor launch a campaign? Was there a holiday, weather event, or major news cycle during the pause weeks? A drop in leads during a holiday week may reflect seasonality rather than ad impact.

### 3. Compare the drop with normal weekly movement
Weekly lead counts move on their own, and small accounts move the most. Read the drop as a range, not a single number:

1. **Break-even drop:** weekly spend ÷ target CPL. At $1,000 a week and a $200 target, the channel has to bring in 5 leads a week to pay for itself. Work this out before pausing.
2. **Measured drop:** average of the trailing 6–8 weeks minus the average of the full pause weeks (leave out the transition week).
3. **Rough margin:** 2 × the standard deviation of the trailing weeks × √(1 ÷ trailing weeks + 1 ÷ full pause weeks). It is an approximation, and it assumes nothing else changed.

| Measured drop ± margin | Call | What to do |
|---|---|---|
| All above break-even | The channel pays for itself | Keep it, and quote the incremental CPL as a range |
| All below break-even | The channel misses the target | Moving budget is justified |
| Break-even falls inside | Inconclusive | Don't move budget on this result. Pause for longer, or use a geo holdout |

If leads don't recover after ads resume, look for another cause (seasonality, tracking, a competitor) before using any of these calls.

**Example:** eight trailing weeks of 19, 22, 24, 23, 28, 25, 26 and 25 average 24, with a standard deviation of 2.7.

| Full pause weeks | Average | Drop ± margin | Call at a break-even of 5 |
|---|---|---|---|
| 2 | 12 | 12 ± 4.3 | Pays for itself |
| 2 | 20.5 | 3.5 ± 4.3 | Inconclusive |
| 6 | 20.5 | 3.5 ± 2.9 | Still inconclusive, with a narrower range |

**Flat is not the same as zero effect.** More pause weeks shrink the margin, but never below 2 × the standard deviation × √(1 ÷ trailing weeks), and each one costs leads if the channel works. Before starting, check that the margin at your planned length is smaller than the break-even drop, and set the longest pause you will accept. If the test can't get there, use a geo holdout.
