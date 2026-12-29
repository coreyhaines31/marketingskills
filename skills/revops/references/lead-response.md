# Lead Response & Fair Distribution

Load this when the user asks how fast reps answer leads, what SLA to set, whether faster follow-up would raise conversion, or whether leads are shared fairly. It covers what the speed-to-lead research supports, how to measure response, and how to check a rotation. For routing order and CRM setup, see [routing-rules.md](routing-rules.md). For enrichment at form submission, see [inbound-routing.md](inbound-routing.md).

## What the Research Supports

| Source | What it found | Limits |
|--------|---------------|--------|
| [Harvard Business Review, 2011](https://hbr.org/2011/03/the-short-life-of-online-sales-leads) | Firms that tried to reach a web lead within an hour were nearly 7x as likely to qualify it as firms that tried even an hour later, and more than 60x as likely as firms that waited 24 hours or longer | 1.25M leads at 29 B2C and 13 B2B US companies. "Qualify" means a meaningful conversation with a key decision maker, not a sale. One author ran a company that sells lead-response software |
| [InsideSales.com/MIT study, 2007](https://www.mortech.com/hs-fs/hub/25649/file-13535879-pdf/docs/mit_study.pdf) | Odds of qualifying were 21x lower when the call came at 30 minutes instead of 5, and 4x lower at 10 minutes instead of 5 | Phone calls only, six companies, vendor data. The authors say it did not address close ratios |

- **Use these for direction, not as multipliers.** "Reply in 5 minutes and convert 21x more" is not what the study says: 21x compares the odds at 5 and 30 minutes, for qualifying.
- **Neither study was an experiment.** Firms and reps that call fast may differ in other ways, and may call the best leads first.
- **Base the target on the user's own data**, measured as below.

## Set the SLA by Intent

One SLA for every lead either rushes ebook downloads or leaves demo requests waiting. Agree a first-touch target for each tier, and write down:

| Term | Decide |
|------|--------|
| **Clock start** | When the lead became workable: form submitted for hand-raisers, stage reached for other MQLs. Not when it was assigned |
| **Clock stop** | First attempt by a person (call, email, message). Autoresponders don't count |
| **Hours** | Business or wall-clock. If business, name the days, hours, and time zone |
| **Breach** | Who is told, and whether the lead changes owner |

A wall-clock SLA needs cover around the clock. A team staffed 40 hours a week covers 24% of the week's 168 hours, so check what share of leads arrives outside staffed hours before promising "5 minutes, always."

## Measure Response Time

1. Keep leads that are **due**: answered, or open for longer than the SLA. An unanswered lead still inside its window is pending, not a miss.
2. Count a due lead with **no attempt as a miss**. It has no response time, so an average drops it silently.
3. Report **share within SLA**, the **median** (with untouched leads ranked slowest), and the **never-touched** count, per intent tier.
4. Split the time into **queue** (submitted to assigned) and **rep** (assigned to first attempt). They have different owners and fixes.

### Worked example

Demo requests, SLA 60 business minutes, hours 9:00-17:00 Monday to Friday. Report run Monday at 10:00.

| Lead | Submitted | First attempt | Business min | Within SLA? |
|------|-----------|---------------|--------------|-------------|
| A | Mon 10:00 | Mon 10:12 | 12 | Yes |
| B | Mon 14:00 | Mon 14:45 | 45 | Yes |
| C | Tue 9:30 | Tue 10:00 | 30 | Yes |
| D | Tue 16:40 | Wed 9:20 | 40 | Yes |
| E | Wed 11:00 | Wed 15:00 | 240 | No |
| F | Thu 13:00 | Fri 13:00 | 480 | No |
| G | Fri 18:30 | Mon 9:25 | 25 | Yes |
| H | Tue 12:00 | None | - | No |
| I | Thu 10:00 | None | - | No |
| J | Mon 9:30 (today) | None | 30 so far | Pending |

Nine leads are due and five were on time: **55.6%** within SLA, median **45 minutes**, **2 of 9 never touched**. The same data gives other answers when the rules slip:

| Mistake | Reported | Problem |
|---------|----------|---------|
| Only count leads that got a reply | 5 of 7 = 71.4% | The two worst outcomes vanish |
| Count the pending lead as a miss | 5 of 10 = 50.0% | J still has 30 minutes left |
| Use wall-clock time for a business-hours SLA | 3 of 9 = 33.3% | D and G fail overnight and over the weekend |
| Report the average | 124.6 minutes | F pulls it up, and H and I are missing from it |
| Start the clock at assignment | 6 of 9 = 66.7% | E sat unassigned for 200 minutes, then the rep took 40 |

Lead E is a routing problem. Coaching the rep would not fix it.

## Does Faster Follow-Up Raise Conversion Here?

Compare fast and slow leads **within the same intent tier**. Reps often answer demo requests first, so a blended comparison credits speed with the intent of the lead.

| | Answered within 1 hour | Answered later |
|---|---|---|
| Demo requests | 64 of 160 qualified (40%) | 14 of 40 (35%) |
| Content downloads | 2 of 40 (5%) | 6 of 160 (3.75%) |
| **All leads** | **66 of 200 (33%)** | **20 of 200 (10%)** |

Blended, fast looks **3.3x** better. Weight each tier equally (there are 200 leads in each) and it is 22.5% against 19.4%, or **1.16x**. Most of the gap is lead mix.

Even the within-tier gap is not proof, because reps may still pick the best demo requests first, and these counts are small. To find out, change the response process for a random half of one tier and compare qualified rates for all leads assigned to each half, including any the team missed.

## Check That Distribution Is Fair

Equal counts are fair only when every rep has the same weight and the same days available. Give each rep a weight (1 for full capacity, less while ramping), then:

```
Expected leads = for each period with the same pool:
                 leads in period × rep weight ÷ total weight of available reps
Balance        = leads received ÷ expected leads
```

### Worked example

120 leads in a month. Dee is ramping at half weight. Cam was on leave for the second half.

| Rep | Weight | First half: 70 leads | Second half: 50 leads | Expected | Received | Balance |
|-----|--------|---------------------|-----------------------|----------|----------|---------|
| Ana | 1 | 20 | 20 | 40 | 30 | 0.75 |
| Ben | 1 | 20 | 20 | 40 | 30 | 0.75 |
| Cam | 1 | 20 | 0 (away) | 20 | 30 | **1.5** |
| Dee | 0.5 | 10 | 10 | 20 | 30 | **1.5** |

A count report shows 30 each and looks perfectly even. Cam and Dee got 1.5x their share. Check whether any of Cam's 30 were assigned during the leave, and whether someone answered them.

- **Assign the next lead to the available rep furthest below their expected count.** Update expected counts only for reps who are available.
- **Don't use "fewest leads this month."** It pulls everyone back to equal counts, so Dee loses the ramp allowance. It also treats leave as a debt: a rep who returns with 20 leads while the others have 40 gets the next 20 in a row.
- **Check each intent tier separately.** Equal totals can hide one rep getting most of the demo requests.
- **Leave out leads that skip the rotation**, such as named accounts and existing customers. Report them on their own line.
- **Keep the original assignment when a lead is reassigned**, so a missed lead still counts against the first owner's response time.

## Output

When asked about lead response or fairness, deliver: the SLA per tier with its clock rules, share within SLA with counts, median, never-touched count, queue and rep time, balance per rep, and the one fix that matters most. State the reporting window and how many leads were pending. Don't forecast a conversion lift from published multipliers.
