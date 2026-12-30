# Sequencing and measurement

How to turn the page types into a plan for one site, and how to tell whether the plan is working.

## 1. Map the prompts

Build a table of five to fifteen prompt clusters. A cluster is one buyer intent with its wording variants collapsed into it, not one row per phrasing.

| Prompt cluster | Example wording | Page type that answers it | Live URL today | Gap? |
|---|---|---|---|---|
| Cost of a specific product | "[product] pricing", "how much does [product] cost" | Per-product pricing | `/pricing` (all products, no numbers) | Yes |
| Head-to-head | "[you] vs [rival]" | Comparison, one rival | none | Yes |
| Alternatives | "[rival] alternatives" | Alternatives post | none | Yes |
| Shortlist with no brand named | "best [category] for [job]" | Three-way guide | blog post, generic | Weak |
| Category definition | "what is [category]" | Glossary or product page | product page | No |

Rules for the map:

- Write prompts the way a buyer types them into a chat box, not the way a keyword tool exports them.
- One cluster, one page. If a cluster needs two pages, it was two clusters.
- Mark the page that wins the cluster today, including when it is a third-party page. A rival's alternatives post winning your cluster is a gap, and it is the most expensive kind.

## 2. Score the gaps

| Factor | How to score it | Why it matters |
|---|---|---|
| Prompt importance | Revenue at stake if the answer changes: high, medium, low | A citation on a glossary prompt rarely sells |
| Page-type rate | Comparison 42%, alternatives 57%, pricing 64% of cost answers, three-way guide 87 answers | The study's per-type evidence |
| Effort | Hours: pricing page a day, comparison two to three days, alternatives three days, three-way guide a week | Keeps the order honest |
| Existing asset | Whether a page exists that could be rewritten instead of built | Rewriting a ranked page usually beats a new one |

Order by importance times rate, divided by effort. In practice the order lands on pricing, then comparison for the top one or two rivals, then alternatives, then a three-way guide. If it does not, the input was probably wrong: check whether the pricing pages really carry numbers.

## 3. A quarter that is realistic

| Week | Work |
|---|---|
| 1 | Per-product pricing pages, all products with their own price |
| 2 to 3 | Comparison page for the top rival, hand-written, reviewed by someone who sells against it |
| 4 | Alternatives post for the same rival |
| 5 to 6 | Three-way guide for the cluster where the brand is not named |
| 7 | Fix what measurement found: missing price, missing table, wrong title |
| 8 to 13 | Repeat for the next two rivals, one page at a time |

Four to eight pages in a quarter is a program. More than that and the review, the prices and the fairness checks all get skipped, which is the failure mode the evidence warns about.

## 4. Measurement

Run the prompt cluster, not the page. Three to five runs per prompt per engine, same wording each month.

| Field | Example |
|---|---|
| Date | 2026-12-30 |
| Engine | ChatGPT |
| Prompt cluster | "[you] vs [rival]" |
| Runs | 5 |
| Cited | 3/5 |
| Brand mentioned in answers where cited | 3/3 |
| Page that was cited | `/vs/[rival]` |
| Competing pages cited | rival's own `/vs` page, one review site |
| Note | Rival cited in 4/5; their page has a price table, ours does not yet |

Then per page:

| Check | Question |
|---|---|
| Indexed | Can the engine retrieve the URL at all? |
| Retrieved | Does it appear among the sources for its cluster? |
| Cited | Does the URL appear in the answers? |
| Mentioned | Does the brand name appear in the answer text, not only the URL? |
| Recommended | Is the brand on the shortlist, not just in the sources? This is a different question with a different cause; see ai-seo's citations-vs-recommendations reference. |

## 5. Decision rules

- **Two months, no retrieval:** check the boring causes first. Not indexed, blocked by robots or a login wall, no price, no rival named in the title or H1. Fix those before writing anything new.
- **Retrieved, never cited:** the page is not the best answer to the prompt. Usually it is missing the comparison table, the price, or the direct answer at the top.
- **Cited, never mentioned:** the page is useful and the brand is invisible in it. Put the brand in the answer text, not only in the table.
- **Working:** repeat the format for the next rival, and only then consider templating it.
- **Not working after two honest attempts on two rivals:** the format does not fit this category. Say so and stop, rather than building the remaining eight.
