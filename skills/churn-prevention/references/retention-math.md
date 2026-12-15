# Retention & Churn Math

Load this when the user asks for NRR, GRR, or churn, when two reports show different churn, when monthly churn has to become an annual figure, or when someone wants to know whether a cancel flow or save offer works. For testing method and sample size, see the **ab-testing** skill. For CAC payback, see the **ads** skill's payback reference.

## Fix the Population First

Most retention errors come from counting the wrong customers, not from the arithmetic.

1. **List the customers paying on the first day of the period**, with each one's MRR that day.
2. **Look up the same customers' MRR on the last day.** A customer who left has $0.
3. **Leave out everyone else.** Customers who joined during the period, and earlier churned customers who came back, belong in new and reactivation MRR.

Always go forward from the starting list. Starting from today's customers and looking back [leaves out everyone who churned](https://kellblog.com/2016/12/27/a-fresh-look-at-how-to-measure-saas-churn-rates), so the result looks better than it is.

```
Logo churn          = starting customers no longer paying at the end ÷ starting customers
Gross MRR churn     = (churned MRR + contraction MRR) ÷ starting MRR
GRR                 = sum of min(start MRR, end MRR) per starting customer ÷ starting MRR
NRR                 = end MRR of the starting customers ÷ starting MRR
```

With contraction and expansion netted per customer, GRR = 1 − gross MRR churn, and NRR = GRR + expansion MRR ÷ starting MRR.

### Worked example (12 months)

| Customers on day one | Count | Start MRR | End MRR | Capped at start |
|----------------------|-------|-----------|---------|-----------------|
| Unchanged | 70 | $35,000 | $35,000 | $35,000 |
| Upgraded | 12 | $6,000 | $10,000 | $6,000 |
| Downgraded | 8 | $5,000 | $3,000 | $3,000 |
| Cancelled | 10 | $4,000 | $0 | $0 |
| **Total** | **100** | **$50,000** | **$48,000** | **$44,000** |

Another 25 customers joined during the year and pay $12,500 at the end.

| Metric | Calculation | Result |
|--------|-------------|--------|
| Logo churn | 10 ÷ 100 | 10% |
| GRR | 44,000 ÷ 50,000 | 88% |
| NRR | 48,000 ÷ 50,000 | 96% |
| Wrong "NRR" with new customers included | (48,000 + 12,500) ÷ 50,000 | 121% |

Total MRR grew 21%, but the existing base shrank 4%. The 121% hides that the growth came only from new sales.

- **GRR can't exceed 100%**, because [each customer is capped at their starting MRR](https://www.saas-capital.com/blog/good-retention-rate-for-saas-company/). A higher figure means expansion or new customers leaked in.
- **Report GRR next to NRR.** Expansion from a few large accounts can hold NRR up while many small ones leave.
- **Cap per customer, not per line item.** A customer who drops $300 of seats and adds a $200 add-on contracted by $100. Adding up line items reports $300 of contraction and $200 of expansion: same NRR, lower GRR.

## Reconcile Before You Report

The MRR movements must add up to the ending MRR:

```
Start + new + reactivation + expansion − contraction − churned = End
50,000 + 12,500 + 0 + 4,000 − 2,000 − 4,000 = 60,500
```

If they don't, fix the data before quoting a rate.

**Don't put these totals straight into GRR or NRR.** They also cover customers who joined during the period and then upgraded, downgraded, or left. Say one more customer had joined at $2,000 and cancelled the same year. Churned MRR in the movements would be $6,000, giving a GRR of 84%. It is still 88%, because that customer was never in the starting group.

Usual causes of a gap or a wrong rate:

- **Plan changes logged as cancel plus new.** A customer moved to a new subscription shows up as one churned and one new customer.
- **Churn date.** Count churn when the paid term ends, not on the cancel click. For failed payments, count it when you stop trying to collect and close the account. Keep to both rules.
- **Discounts.** Decide whether MRR is before or after discounts. After discounts, a "saved" customer on 25% off counts as contraction.
- **Paused accounts.** A paused customer paying $0 isn't retained revenue. Show paused MRR on its own row.
- **Annual plans.** Divide the annual price by 12; don't book it all in the billing month.
- **Currencies.** Convert both dates at one fixed rate, or exchange-rate moves show up as expansion and contraction.

## Why Two Tools Show Different Churn

Check the definition before looking for a bug. [Stripe's subscriber churn rate](https://docs.stripe.com/billing/subscriptions/analytics) divides by starting subscribers **plus** the new ones added in the window, and counts everyone who churned.

Example: 1,000 customers at the start, 100 join, 100 churn, and 15 of those 100 had joined that month.

| Definition | Calculation | Rate |
|------------|-------------|------|
| Stripe | 100 ÷ (1,000 + 100) | 9.1% |
| All churned ÷ starting customers | 100 ÷ 1,000 | 10.0% |
| Starting customers only | 85 ÷ 1,000 | 8.5% |

Pick one, write it next to the number, and never compare a rate from one definition with a target or past figure from another.

## Monthly to Annual: Compound, Don't Multiply

```
Annual churn  = 1 − (1 − monthly churn)^12
Monthly churn = 1 − (1 − annual churn)^(1/12)
```

| Monthly churn | × 12 (wrong) | Annual churn |
|---------------|--------------|--------------|
| 2% | 24% | 21.5% |
| 5% | 60% | 46.0% |
| 7% | 84% | 58.1% |
| 10% | 120% (impossible) | 71.8% |

The formula assumes churn is the same every month. New customers often leave faster: a cohort losing 10% a month for three months and then 2% a month loses **39.2%** in its first year (1 − 0.90³ × 0.98⁹). Once a cohort is 12 months old, report what it did instead of the formula.

## Annual Contracts: Use What Was Up for Renewal

A customer in the middle of an annual contract can't leave, so dividing by the whole base hides the risk.

Example: $1,200,000 ARR, of which $300,000 came up for renewal this quarter and $30,000 was lost.

| Base | Calculation | Rate |
|------|-------------|------|
| Whole base | 30,000 ÷ 1,200,000 | 2.5% for the quarter |
| Available to renew | 30,000 ÷ 300,000 | **10% of renewals lost** |

Multiplying 2.5% by 4 gives 10% here only because exactly a quarter of the base renewed. If renewals bunch in one quarter, it misleads. Report the renewal-base rate with the amount that was up for renewal. Customers can also leave or shrink outside their renewal window: either list those losses separately, or [add those accounts to the base as well as the loss](https://kellblog.com/2016/12/27/a-fresh-look-at-how-to-measure-saas-churn-rates).

## Segment Before Explaining a Change

Blended churn can rise while every segment improves:

| | Last quarter | This quarter |
|---|---|---|
| Small accounts | 20 of 400 (5.0%) | 56 of 1,400 (4.0%) |
| Large accounts | 6 of 600 (1.0%) | 3 of 600 (0.5%) |
| **Blended** | **26 of 1,000 (2.6%)** | **59 of 2,000 (2.95%)** |

Retention got better in both groups; the mix moved toward small accounts. Split voluntary from failed-payment churn the same way, because they have different fixes.

**Show counts with rates.** 3 churned of 40 is 7.5%, but the 95% range (Wilson) runs from about 2.6% to 19.9%. Going from 3 to 5 is not a trend.

## Did the Save Flow Work?

**Save rate is not customers saved.** Some people who accept an offer would have stayed anyway, and some cancel a month later. To measure the effect:

1. At the cancel click, randomly send a share of customers to a plain confirmation with no offer. Both paths must let them cancel just as easily.
2. Count who is **still paying** a fixed time later, after any discount or pause ends.
3. Compare everyone in each group, not only the people who accepted.

### Worked example

1,000 cancel sessions on a $49/month plan, split evenly. The offer is 25% off for 3 months.

| | Offer shown | No offer |
|---|---|---|
| Sessions | 500 | 500 |
| Accepted the offer | 150 | — |
| Still paying at day 120 | 110 (22%) | 60 (12%) |

- Dashboard save rate: 150 ÷ 500 = **30%**.
- Real effect: 22% − 12% = **10 points**, or **50 customers** kept, a third of the 150 reported. The 95% range is about 5.4 to 14.6 points.
- Discount cost: 150 × $49 × 25% × 3 = **$5,512.50**, at most, because it goes to everyone who accepted.
- Contribution from the 50 extra customers at an assumed 80% gross margin: 50 × $49 × 80% = **$1,960 a month** before the discount.
- Break-even: 5,512.50 ÷ 1,960 = **2.8 months** of extra paid time per customer kept. The day-120 counts don't show how much of that has already happened. Add up the months paid in each group to find out, and keep tracking both.

No control group? Say "150 accepted the offer," not "we saved 150 customers," and report how many still pay after the discount ends.

The same applies to outreach based on a health score. In two field experiments on consumer services, the customers most likely to churn were [not necessarily the best ones to target](https://doi.org/10.1509/jmr.16.0163); how they respond to the offer mattered more. Treat that as a reason to test, not proof for B2B. Hold out some at-risk accounts before crediting the program.

## Common Failure Modes

- **New or returning customers in NRR.** The number then measures growth, not retention.
- **Monthly churn × 12.**
- **One blended rate** across plans, sizes, or voluntary and failed-payment churn.
- **Whole-base churn for annual contracts**, which looks low until the renewals come due.
- **Accepted offers reported as saved customers.**
- **A benchmark with another definition.** Compare with your own past first.

## Output

When asked for retention math, deliver: the population and dates, the definition of each metric, the MRR reconciliation, logo churn with GRR and NRR and their counts, the split by segment, and the one decision it points to. Flag small cohorts, missing control groups, and any figure the user gave that mixes definitions.
