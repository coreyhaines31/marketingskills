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
- **Phase 1: Pre-Pause Baseline (2–4 weeks):** Normal ad spend active. Also pull weekly totals for the trailing 6–8 weeks from the phone log and CRM. Their low and high are the account's normal range, which the pause weeks are read against.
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

### 3. Compare the pause weeks with the normal range
Weekly lead counts move on their own, and small accounts move the most. Before deciding, check each full pause week (after the transition week) against the low and high of the trailing 6–8 weeks:

| Full pause weeks | Call | What to do |
|---|---|---|
| All below the range, and leads recover after ads resume | Leads fell when ads stopped | Use the incremental CPL to judge the channel, and quote it as an estimate |
| Inside the range | Inconclusive | Don't call the channel non-incremental or move its budget on this result |
| Mixed, or no recovery after ads resume | Inconclusive | Look for another cause (seasonality, tracking, a competitor), then repeat the test |

If the normal range is 19–28 leads a week, pause weeks of 13 and 11 sit well below it. Pause weeks of 21 and 20 don't, even though they are lower than the average of 24.

**Flat is not the same as zero effect.** Before pausing, work out the drop you need to be able to see: weekly spend ÷ target CPL. At $1,000 a week and a $200 target, the channel only has to bring in 5 leads a week to pay for itself. If the normal range is wider than that, a 2-week pause can miss a channel that pays. Pause for longer, or use a geo holdout.
