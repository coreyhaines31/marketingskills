# Evidence and limits

## The dataset

The docs findings come from the same study the ai-citation-pages skill uses: 38,502 AI answers to 1,505 buyer prompts, 307,130 citations, across five brands (Zapier, Lovable, Wise, Supabase, Cursor), seven AI engines, US, collected 2 to 11 September 2026, analysed by Kevin Indig for the Growth Memo and published 28 December 2026. The data was supplied by AirOps.

The docs subset is one brand: Supabase, a developer platform with a large public docs site.

## What was counted

| Number | What it counts |
|---|---|
| 2,847 | Answers mentioning Supabase across the prompt set |
| 25% | Share of those answers that cite a Supabase docs page |
| 180 guide pages in 721 answers | Citation weight carried by guide-style docs pages |
| 23 reference pages in 36 answers | Citation weight carried by API reference pages |
| 120 against 34 | Answers citing the Edge Functions guide against the marketing page for the same product |
| 110 against 54 | Row-level security guide against its marketing page |
| 68 against 20 | Auth guide against its marketing page |

The study's own summary is that Supabase's docs are cited in a quarter of the answers mentioning the company, ahead of its competitors, and that its guides outperform both its reference pages and its own marketing pages for the same products.

## What it does not show

- **One brand, one category.** A developer tool with an unusually good public docs set, in a category where buyers read docs before buying. A healthcare, consumer or services product will not replicate the rate.
- **Correlation.** Nothing here proves the guides caused the citations. Supabase is also the best-known product in its category, and the prompts were built around the brands studied.
- **One market, one window.** Four days of answers in the US, engines pooled, no per-engine split.
- **Page classification by URL.** A page that reads as a guide but sits under a reference path may be counted as reference, and the reverse.
- **No conversion data.** The study measures citations and mentions, not signups, pipeline or retention from docs readers. The link from docs citations to revenue is unproven in this dataset.

## How to use the numbers

- Use the direction confidently: docs can be the most-cited surface on a site, and within docs the weight sits in guides rather than reference.
- Quote the ratio with its denominators: 180 guide pages appearing in 721 answers against 23 reference pages in 36. That comparison survives scrutiny better than a percentage.
- Do not port the 25% to another product. Say "in a developer-tools category, a quarter of the answers mentioning the brand cited its docs" and then measure the user's own baseline.
- Pair the citation numbers with a conversion check from the user's own analytics before promising that docs work will produce signups. The study does not measure that link.
