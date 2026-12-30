# Evidence and limits

The build order in this skill rests on one study. This file sets out how it was built, what each number measures, and what it cannot support.

## The dataset

| Item | Detail |
|---|---|
| Answers analysed | 38,502 |
| Buyer prompts | 1,505 (301 per brand) |
| Citations | 307,130 |
| Brands | Zapier, Lovable, Wise, Supabase, Cursor |
| Engines | Seven, not individually named in the published analysis |
| Market | US |
| Collection window | 2 to 11 September 2026; 99.6% of answers fall in 8 to 11 September |
| Answers per prompt | About 25 |
| Analyst | Kevin Indig, Growth Memo, published 28 December 2026 |
| Data source | AirOps |

Prompts naming the brand were excluded from the headline rates, because a prompt that names a brand inflates every brand-related number. Comparison and alternatives sections are the exception: there, the brand name is the point of the question.

Mentions and citations are counted separately. A **mention** means the brand name appears in the answer text. A **citation** means a page URL appears among the answer's sources. Pages were classified by URL structure: a comparison page carries both brand names, a best-of list contains "best" or "top". That classification is a tool signal, not a confirmed statement from any engine.

## What each number measures

| Number | What it counts | Page type it supports |
|---|---|---|
| 42% of 561 comparison answers | Answers to prompts comparing the brand with a rival that cite one of the brand's own comparison pages | Comparison pages, you against one rival |
| 87 answers | Answers to prompts that never name the brand, from a single three-way guide | Three-way guides |
| 99% against 26% | Share of answers mentioning the brand, where one of its comparison guides is among the sources against where none is | Three-way guides, comparison pages |
| 57% of 987 alternatives answers | Answers to alternatives prompts that cite a competitor's alternatives post | Alternatives post |
| 52% to 69% | Share of answers mentioning the brand that wrote the cited alternatives post; 10% to 18% where its post is not cited | Alternatives post |
| 174 to 83 | Answers citing a brand's per-product pricing sub-pages against answers citing its single pricing page | Per-product pricing pages |
| 64% against 2% | Share of cost answers citing a vendor pricing page, against the share on other prompts in the same category | Per-product pricing pages |
| 130 to 1 | Answers citing a hand-written comparison article against a programmatic comparison page for the same rival | Format choice within a page type |

Supporting detail from the same analysis, useful when a user asks how much of this is one brand's luck:

- A rival's comparison page on the same subject can match the brand's, page for page. The gap opens on prompts a rival has not covered at all, where the brand with coverage is cited in about half the answers and the one without is cited in a handful.
- The challenger benefits more than the incumbent. The incumbent's many posts about smaller rivals drew citations in 4% of answers, because the challengers wrote the lists that buyers were asking for.
- An outsider can win a category it does not sell in. In one category, a brand that sells no product of that kind appeared in 575 of 6,485 answers, ahead of the category leader, largely from one roundup that documented its testing method.
- Third-party pricing posts can match the vendor's own pages. Publishing your own is not a guarantee of being the cited source, only of being in the running.

## Which brand each number comes from

The study pooled five brands but not every finding was measured on all of them. Quote the brand with the number, or the claim will not survive a reader who checks it.

| Finding | Brand and base |
|---|---|
| 42% of comparison answers cite one of the brand's own comparison pages | Wise, 561 answers comparing Wise with a rival |
| 87 answers from one three-way guide, and 99% against 26% | Lovable, three-way guide comparing Bolt, Replit and Lovable |
| 57% of alternatives answers cite a competitor's post | All five brands, 987 alternatives answers |
| 52% to 69% against 10% to 18% | Wise, Lovable and Cursor on alternatives questions |
| 174 to 83 | Wise's per-product pricing sub-pages against its main pricing page |
| 64% against 2% | Supabase's category, cost questions against all other questions |
| 130 to 1 | Wise, a hand-written comparison article against a programmatic comparison page for the same rival |

## Reconciling with the format shift in ai-seo

ai-seo's format-volatility reference records comparison-page citations falling 32.1% on one engine's August 2026 model, while this dataset, collected in September 2026, shows comparison pages cited in 42% of comparison answers. The two do not conflict, and they are not measuring the same thing:

- 42% is a **share within a prompt type**: of the answers to prompts that compare two products, how many cite the brand's own comparison page.
- The 32.1% fall is a **change over time on one platform**: how often that engine cited comparison pages at all, before and after a model change.

A format can lose share overall and still be the page type that wins its own prompt. The practical rule is to check the engines the user cares about directly rather than assume either number applies to them.

## Pricing, in more detail

The 174 to 83 pair is one brand's pricing section, where the prices are split by product: card fees, sending money, business accounts. The sub-pages are cited in 174 answers and the main pricing page in 83. It is not a database-category finding, and it is the only brand in the set that structures its pricing that way.

The rest of the pricing evidence:

| Finding | Number |
|---|---|
| Cost answers in the database category citing a vendor pricing page or pricing post | 64% |
| Answers to every other question in that category citing one | 2% |
| Cost answers in that category citing the brand's own pricing page | 19% of 635 |
| Third-party "pricing" posts about the brand against its own pricing pages | 107 against 122 |
| Third-party pricing posts about the money-transfer brand | 4 |
| A pricing page's standing inside its own site | The most-cited URL on one brand's site, the second most-cited on another's |

What the page has to contain, from the same analysis: plans, limits and per-unit prices in plain text, a comparison table, and an FAQ. The brands whose pricing pages get cited all do this; what differs is only where the prices live, one page per product or one page for everything.

The nuance worth keeping: publishing your own price does not make you the cited source. Third-party posts about a brand's pricing came within 15 answers of the brand's own pages, and in one category a third-party roundup was cited 39 times against 16 for the vendor's pricing page. The page has to be the clearest statement of the price, not only the official one.

Two categories showed no gap between the brand and a rival on pricing pages, which is a reminder that this page type is table stakes once both sides publish numbers.

## Programmatic, in more detail

The study gives both directions, and a skill that quotes only one of them is easy to dismantle.

| Finding | Number |
|---|---|
| Hand-written comparison article against the programmatic comparison page for the same rival | 130 answers to 1 |
| Programmatic route pages, one per destination country | 25% of 560 remittance answers cite one |
| One destination's route page against four rivals' route pages | 36, against 21, 11, 4 and 1 |
| Route pages cited at least once, brand against two rivals | 161, against 37 and 21 |
| Brand mentions in those answers, with or without a route page among the sources | 90%, unchanged |

Why the route pages work: each one prices a concrete transfer in a comparison table and states the fee as a formula. The rival pages that compare fees without stating one for a concrete amount are cited far less. The local edition matters too: on US prompts, the US edition of one comparison page was cited 130 times against 19 for the UK edition.

So the rule is not "programmatic fails". It is that a template carries citations when every generated page answers its own question word for word and carries its own number, and fails when it swaps a variable into one page's argument. The comparison-page template in this data did the second.

## Where this comes from

Kevin Indig and Amanda Johnson, Growth Memo, 28 December 2026, using the AirOps dataset: https://www.growth-memo.com/p/6-examples-of-aeo-tactics-that-work

Two secondary write-ups the same week corroborate the headline figures and are easier to check quickly: SERP Journal (28 December) and The Keyword (29 December). Neither carries the per-product pricing pair, which is why it is worth citing the Growth Memo original directly when the number matters.

## What it does not show

- **Correlation, not causation.** Nothing here proves that publishing a page caused an engine to cite or mention a brand. The page may be cited because the brand is already the one buyers ask about.
- **Home advantage.** Prompts were built around the five brands, which gives each of them an advantage over its rivals in its own prompt set.
- **One market, one window.** Four days of answers in the US. Rates for another country, language or quarter may differ.
- **Engines pooled.** Seven engines, no per-engine breakdown. A user asking "does this work on ChatGPT specifically" cannot be answered from this dataset; check the engine directly.
- **Five categories.** Productivity software, AI app builders, money transfer, databases, developer tools. Rates in healthcare, local services or B2B hardware are not established by it.
- **URL classification.** Page types were inferred from URL structure, so a page that does both a comparison and a roundup may be counted in one bucket.

## How to use the numbers

- Use them to **justify the first page**, not to forecast a campaign. "Comparison prompts are answered from comparison pages 42% of the time in this dataset, and you have none" is a fair claim. "Building eight comparison pages will get us cited in 42% of answers" is not.
- Quote the denominator. "42% of 561 answers" is checkable; "42% of the time" invites a forecast.
- Name the date and the market in any client-facing version. A rate from September 2026 in the US is a starting hypothesis for another market, not a target.
- When a client asks whether the tactic is safe: the same analysis warns that it holds up only on top of a product people want and a broader organic strategy, and that scaled to hundreds of pages in isolation it becomes a hack that search engines have historically caught up with.
