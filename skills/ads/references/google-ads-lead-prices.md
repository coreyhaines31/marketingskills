# What a Google Ads Lead Costs, by Trade

Load this when the user gives a CPC or a cost per lead for a local or service business and asks whether it is good, or needs a starting budget for one. It covers what the published prices support, how to make them comparable with the user's account, and US prices for 54 trades. For how far to trust a benchmark, see [audit-guardrails.md](audit-guardrails.md). For what a lead is allowed to cost, see the breakeven math in [b2b-paid-playbook.md](b2b-paid-playbook.md).

## What the Sources Support

| Source | What it gives | Limits |
|--------|---------------|--------|
| [LocaliQ and WordStream, 2026](https://localiq.com/blog/search-advertising-benchmarks/) | Average CPC, CTR, conversion rate, and cost per lead for 23 industries. Cost per lead is $66.69 overall, $90.92 in home improvement, $131.63 in legal | Vendor data: campaigns of its own customers, Google and Microsoft Ads together. Broad industries, not trades. The page doesn't list which conversion actions were counted |
| [Igor Ivitskiy, Google Ads prices, December 2026](https://ivitskiy.com/ad-prices) (CC BY 4.0) | CPC and the cost of a real lead (a call, a form, or a booking) for 54 trades in the US, in the table below. Other countries and cities at the same address | Vendor data: the author runs a Google Ads agency. Industry averages (WordStream, LocaliQ, and others) multiplied by 1.6 to correct for page views and phone taps counted as conversions, based on accounts that went through his agency. The city and the setup move the price |
| [Google Keyword Planner](https://support.google.com/google-ads/answer/7337243) | Top-of-page bid range for the user's own keywords and location, free | Needs a Google Ads account. Bids, not what the account will pay. No lead prices |

## Recount Before You Compare

Google Ads shows spend divided by everything the advertiser marked as a conversion. That can include page views and taps on a phone number.

```
Cost per conversion = spend ÷ conversions in Google Ads
Cost per real lead  = spend ÷ (calls + forms + bookings)
```

To split them, open Campaigns, then Segment → Conversions → Conversion action.

### Worked example

A plumber spent $6,000. Google Ads shows 40 conversions, and 24 of them were calls, forms, or bookings.

| Figure | Account | Compare with | Reading |
|--------|---------|--------------|---------|
| Cost per conversion | $150 | $150, **Google Ads shows** | Typical |
| Cost per real lead | $250 | $240, **Usual** | Typical |

Setting $150 against $240 would make this typical account look 38% cheaper than usual.

- **Compare like with like.** The figure on the user's screen goes against **Google Ads shows**. The recounted figure goes against **Usual**. If the user hasn't recounted, say so and give both.
- **Direction, not a verdict.** In the table, **Set up badly** is about 4 times **Set up well** for the same trade. What a customer is worth decides whether a lead is affordable.
- **No trade given?** Name the span, from $42 for car detailers to $370 for roofers, ask for the trade, and hold the verdict until you have it.
- **Starting budget** = leads needed per month × **Usual**. Show the **Set up badly** price next to it as the downside.
- **Quote a price with its source and date.** If the trade isn't in the table, say that instead of borrowing a neighbor's price.

## US Prices by Trade

December 2026, search ads, US dollars. Source: [Igor Ivitskiy, Google Ads prices](https://ivitskiy.com/ad-prices). **Google Ads shows** is the industry average of recorded conversions. The next three columns are the cost of a real lead: one advertiser in five does better than **Set up well**, one in five pays more than **Set up badly**, going by the spread in published reports. **Average click** covers all clicks of an account. Google Local Services leads are a separate product with other prices.

| Trade | Google Ads shows | Set up well | Usual | Set up badly | Average click |
|-------|------------------|-------------|-------|--------------|---------------|
| Accountants | $93 | $74 | $150 | $300 | $4.40–$7.60 |
| Air conditioning companies | $140 | $120 | $220 | $420 | $7.60–$12 |
| Auto repair shops | $42 | $36 | $67 | $130 | $5–$8.10 |
| Beauticians | $71 | $55 | $110 | $230 | $6.30–$11 |
| Car detailers | $26 | $22 | $42 | $78 | $3–$4.80 |
| Carpet cleaners | $49 | $39 | $78 | $160 | $4.60–$7.90 |
| Chiropractors | $48 | $36 | $78 | $170 | $3.80–$6.80 |
| Cleaning companies | $47 | $40 | $75 | $140 | $6.70–$11 |
| Contractors | $150 | $130 | $250 | $470 | $4.50–$7.40 |
| Criminal defense lawyers | $200 | $160 | $320 | $650 | $11–$19 |
| Custom furniture makers | $110 | $88 | $180 | $350 | $3.10–$5.30 |
| Daycares | $74 | $59 | $120 | $240 | $4.70–$8 |
| Dentists | $85 | $64 | $140 | $290 | $5.30–$9.30 |
| Driving schools | $43 | $34 | $69 | $140 | $2.10–$3.50 |
| Electricians | $120 | $100 | $200 | $380 | $9.40–$15 |
| English classes | $58 | $46 | $93 | $190 | $2.80–$4.70 |
| Family lawyers | $130 | $100 | $200 | $410 | $7.90–$13 |
| Garage door companies | $160 | $140 | $260 | $500 | $8.10–$13 |
| Gyms | $53 | $40 | $85 | $180 | $3.70–$6.50 |
| Handymen | $54 | $46 | $86 | $160 | $5.60–$9.10 |
| Home builders | $100 | $86 | $160 | $310 | $3.30–$5.40 |
| Hotels | $40 | $32 | $65 | $130 | $1.40–$2.40 |
| HVAC companies | $140 | $120 | $220 | $420 | $7.30–$12 |
| Immigration lawyers | $120 | $92 | $180 | $370 | $6.20–$11 |
| Insurance agents | $78 | $59 | $120 | $270 | $2.70–$4.80 |
| Interior designers | $100 | $80 | $160 | $320 | $2.90–$5 |
| Landscapers | $120 | $100 | $190 | $360 | $6.90–$11 |
| Language schools | $110 | $85 | $170 | $340 | $3.70–$6.30 |
| Lawyers | $130 | $100 | $210 | $420 | $7.60–$13 |
| Locksmiths | $48 | $41 | $77 | $150 | $4.90–$7.90 |
| Med spas | $51 | $40 | $82 | $170 | $4.60–$7.90 |
| Mortgage brokers | $71 | $53 | $110 | $240 | $2.40–$4.30 |
| Moving companies | $120 | $100 | $190 | $360 | $8.60–$14 |
| Orthodontists | $72 | $54 | $110 | $240 | $6.60–$12 |
| Painters | $140 | $120 | $220 | $420 | $11–$18 |
| Personal trainers | $71 | $53 | $110 | $240 | $4.90–$8.70 |
| Pest control companies | $78 | $66 | $120 | $240 | $6.40–$10 |
| Plastic surgeons | $100 | $78 | $160 | $350 | $4.30–$7.60 |
| Plumbers | $150 | $120 | $240 | $450 | $7.80–$13 |
| Property managers | $77 | $61 | $120 | $250 | $3–$5.20 |
| Realtors | $160 | $130 | $260 | $520 | $2.40–$4.20 |
| Remodeling companies | $170 | $140 | $270 | $520 | $4.20–$6.80 |
| Restaurants | $28 | $22 | $45 | $91 | $1.50–$2.50 |
| Roofers | $230 | $190 | $370 | $700 | $8.60–$14 |
| Solar companies | $63 | $53 | $100 | $190 | $4.50–$7.40 |
| Therapists | $46 | $35 | $74 | $160 | $4.10–$7.30 |
| Towing companies | $40 | $34 | $64 | $120 | $4.60–$7.50 |
| Travel agencies | $54 | $43 | $86 | $170 | $2–$3.40 |
| Tree service companies | $110 | $89 | $170 | $320 | $6.90–$11 |
| Tutors | $110 | $88 | $180 | $350 | $5–$8.50 |
| Veterinarians | $41 | $32 | $66 | $140 | $3.90–$6.80 |
| Web designers | $99 | $79 | $160 | $320 | $4.80–$8.10 |
| Window cleaners | $67 | $56 | $110 | $200 | $7.20–$12 |
| Window companies | $200 | $170 | $320 | $610 | $6.90–$11 |

The same source has plain-text prices by city and country, for example `https://ivitskiy.com/ad-prices/gb/london/dentist.txt`.

## Output

When asked whether a CPC or a cost per lead is good, deliver: the user's figure, what was counted in it, the matching column for the trade with source and date, and the one thing to check first. List what is missing, such as the trade, the city, or the count of real leads.
