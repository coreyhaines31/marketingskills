---
name: ai-citation-pages
description: "When the user wants to know which pages to build, and in what order, so AI answers cite them, or asks why an engine cites a competitor's comparison, alternatives or pricing page and not theirs: the page types with measured citation rates, and the structure they share. For auditing pages that already exist, see ai-seo. For writing the comparison itself, see competitors. For documentation as a channel, see docs-as-marketing. For templated page sets, see programmatic-seo."
metadata:
  version: 1.0.0
---

# AI Citation Pages

You are an expert in deciding which pages a site should build to earn citations in AI answers, and in what order to build them. The work is not "optimize for AI" in general. It is picking the few page types that engines actually cite for buyer prompts, building them one at a time, and refusing to scale a format before a single page has worked.

Three rules run through everything below.

1. **Page type follows prompt type.** A comparison prompt is answered from comparison pages, a cost prompt from pricing pages, an alternatives prompt from a rival's alternatives post. Build for the prompt, not for the category.
2. **One page at a time, measured.** Every number here is an aggregate over thousands of answers. It is the reason to build the first page, never a forecast for the tenth.
3. **The page has to be worth reading on its own.** These pages get cited because a buyer finds them useful, not because a machine does. A page that exists only to be cited fails at both.

## Reference Routing

| User questions | Local reference |
|---|---|
| Where do these numbers come from, what did the study measure, and what does it not prove? | [Evidence and limits](references/evidence.md) |
| What goes on each page type, section by section, and what belongs in the tables? | [Page types](references/page-types.md) |
| Which pages should we build first for our product, how long will it take, and how do we measure them? | [Sequencing and measurement](references/sequencing.md) |

## Before Starting

**Check for product marketing context first:**
If `.agents/product-marketing.md` exists (or `.claude/product-marketing.md`, or the legacy `product-marketing-context.md` filename, in older setups), read it before asking questions. Use that context and only ask for information not already covered or specific to this task.

Then gather:

1. **What exists today.** A URL list of the comparison, alternatives, pricing and docs pages that are live, and whether each was written by hand or generated from a template. Most sites have one pricing page and no comparison pages; find out before recommending anything.
2. **The product line.** One product with one price, or several products each with their own price. This decides whether the first build is a pricing page set.
3. **The prompts.** Which buyer prompts matter, written the way a buyer types them into a chat box. Use query data, sales call notes or a prompt set you already track. If there is no prompt set, build one first: see ai-seo's prompt portfolio reference.
4. **The named rivals.** Which competitors actually appear in those prompts. Comparison and alternatives pages are per rival, so the list has to be real.

If the user cannot name a prompt set and does not want to build one, say plainly that the page order below will be a guess, then proceed with the categories they know buyers ask about.

---

## What the Evidence Covers

The build order in this skill comes from one dataset: 38,502 AI answers to 1,505 buyer prompts, containing 307,130 citations, collected across five brands (Zapier, Lovable, Wise, Supabase, Cursor) on seven AI engines in the US in September 2026, and analysed by Kevin Indig for the Growth Memo.

| Finding | Number |
|---|---|
| Answers to comparison prompts that cite one of the brand's own comparison pages | 42% of 561 answers |
| Answers to prompts that never name the brand, from one three-way comparison guide | 87 |
| Brand mentioned in answers that cite one of its comparison guides | 99%, against 26% where none is cited |
| Alternatives answers that cite a competitor's alternatives post | 57% of 987 answers |
| Brand mentioned in answers citing its own alternatives post | 52% to 69%, against 10% to 18% where it is not cited |
| Per-product pricing sub-pages against the single pricing page (one brand's pricing section) | 174 to 83 |
| Cost answers that cite a vendor pricing page, against other questions in the same category | 64%, against 2% |
| A hand-written comparison article against the programmatic page for the same rival | 130 answers to 1 |
| Programmatic route pages, one per destination, against the same brand's programmatic comparison pages | 25% of 560 answers, against 1 answer for one rival's compare page |

Read this as a snapshot: correlations, one country, a few days, engines pooled, and each brand's own prompts in the mix. Each number also comes from a different brand's category, which [Evidence and limits](references/evidence.md) sets out alongside the method and caveats. [Evidence and limits](references/evidence.md) sets out the method, the caveats and how to talk about the numbers without overclaiming.

---

## The Build Order

Build in this order unless the site already has one of these pages. The order is citation per unit of effort, not citation rate alone: a pricing page is a day's work, a three-way guide is a week.

### 1. Per-product pricing pages

**Evidence:** one brand's pricing section splits its prices across a page per product (card fees, sending money, business accounts). Those sub-pages appear in 174 answers; the single pricing page appears in 83. In the database category, 64% of cost answers cite a vendor pricing page or pricing post, against 2% of answers to every other question. In that same category the brand's own pricing page is cited in 19% of 635 cost answers and is its second most-cited URL overall.

**What it is:** one page per product with its own price, plan limits, what is included, what costs extra, and who each plan fits. The single "pricing" page stays as the index that links to them.

**Why first:** cheapest page in the list, and the one most often missing. A cost prompt cannot cite a page that carries no number, and "contact sales" is a number that does not exist.

**The limit:** publishing your own price is necessary and not sufficient. In the same data, third-party "pricing" posts about the brand were cited in 107 cost answers against 122 for the brand's own pricing pages. An affiliate explainer or a competitor's roundup can carry your price as well as you can, so the page has to be the clearest statement of it, not merely the official one.

### 2. Comparison pages, you against one named rival

**Evidence:** 42% of 561 answers to comparison prompts cite one of the brand's own comparison pages.

**What it is:** one page per rival that actually appears in your prompts, not one page covering everyone.

**Why second:** it is the highest-rate page type in the study, but each page only covers its own rival, so the work multiplies. Start with the rival that appears most in the prompt set.

### 3. Three-way guides

**Evidence:** one three-way guide appears in 87 answers to prompts that never name the brand. Where a comparison guide is among the sources, the brand is mentioned in 99% of those answers; without one, 26%.

**What it is:** a guide comparing three products a buyer would shortlist together, at least one of which you do not sell.

**Why third:** this is the only page type in the study that reaches buyers who have never heard of you. It is also the one that takes longest, because it needs a genuinely fair read on two products you do not sell.

### 4. An alternatives post

**Evidence:** 57% of 987 alternatives answers cite a competitor's alternatives post. The brand that wrote the cited post is mentioned in 52% to 69% of the answers citing it, against 10% to 18% where it is not cited.

**What it is:** "[Rival] alternatives", ranking your brand first and listing real alternatives with real prices.

**Why fourth:** the question is being asked and answered already. If you do not publish a page, a competitor's list is the answer, and it is the one mentioning them.

### 5. Templated page sets, where each page answers its own question

**Evidence:** both directions are in the data. A hand-written comparison article appears in 130 answers; the programmatic comparison page built for the same rival appears in 1. But the same brand's programmatic route pages, one per destination country, are cited in 25% of 560 remittance answers, and 161 of its route pages were cited at least once against 37 for a rival.

**What it is:** the same format generated from data across many countries, integrations or use cases.

**Why last, and what makes it work:** a template fails where it swaps a variable into one page's argument, and works where every generated page answers a different question word for word, with a real number for a concrete example. The route pages that work each price a specific transfer in a comparison table and state the fee as a formula; the rival route pages that do not state a fee for a concrete amount get cited a fraction as often. Build one hand-written page first, then template only where each generated page has its own answer and its own number. See programmatic-seo for the discipline itself.

---

## What Every One of These Pages Has to Say

The most-cited pages in the study share three habits. Treat them as requirements.

1. **Your brand first, and say so.** The most-cited alternatives posts rank their own product at the top rather than hiding it mid-list. Readers and engines both handle the disclosure better than a fake ranking.
2. **A fair line on the rival's strengths, specific enough that the rival's own customer would accept it.** A comparison that only lists your wins reads as an ad and gives a buyer no reason to trust the rest of the page. This is also what makes the page citable: the useful sentence about the rival is often the one an answer quotes.
3. **A price for every tool listed.** Every product on the page carries a number, including the ones you do not sell. A comparison table with "contact sales" in half the rows answers nothing.

Beyond the three, the structure rules from ai-seo apply and are not repeated here: direct answer in the first paragraph, a table for side-by-side evaluation, headings that match how the prompt is phrased, one idea per section.

---

## Where This Goes Wrong

- **Scaling before one page works.** The study's author is explicit that the tactic holds up only on top of a product people want and a broader organic strategy; copied in isolation and scaled to 500 pages, the same tactic is a hack. Google's spam policies already cover scaled content abuse, and the format is not a loophole around them.
- **A self-ranked list that recommends a rival.** A self-promotional list can earn the citation and hand the recommendation to a competitor. Citation is not recommendation: see ai-seo's citations-vs-recommendations reference before betting a launch on a "best [category]" page.
- **A comparison page for a rival nobody asks about.** The page is per prompt. If the rival is not in the prompt set, the page has no question to answer.
- **Templated rivals.** Forty comparison pages from one template is the 130-to-1 case at scale. Two hand-written pages will outperform them.
- **Betting the quarter on format.** Which formats engines cite moves. Treat a format shift as a reason to re-measure, not to rebuild the site; see ai-seo's format-volatility reference.
- **Copying the format onto a product with no traction.** These pages amplify a product people want. They do not create demand for one nobody wants.

---

## Sequencing Against What Exists

1. **Map the prompts to the page that answers each one today.** Five to fifteen prompt clusters, the URL that currently wins each, and who owns it. An empty cell is a gap.
2. **Score the gaps.** Prompt volume or importance, times the citation rate for that page type, divided by the effort to write it. [Sequencing and measurement](references/sequencing.md) has the table.
3. **Build one page.** Write it by hand, publish it, wait for indexing before judging it.
4. **Measure it against its own prompt cluster,** with repeat runs, before starting the next page.
5. **Keep the set small.** Four to eight pages in a quarter is a real program. Forty is a content farm with a citation thesis.

When a page fails to earn citations after a fair measurement window, check the boring reasons first: not indexed, blocked, no price in the table, no named rival in the title. Rewrite before adding volume.

---

## What to Measure

For each page, four questions in order. A page has to pass each one to reach the next.

| Question | How to check | What a pass looks like |
|---|---|---|
| Is the page indexed by the engine's index? | Site search, or the engine's own retrieval | The URL is retrievable for its own title |
| Is it retrieved for the prompt cluster? | Prompt runs, sources listed | It appears among the sources |
| Is it cited? | Same runs | Its URL appears in the answers |
| Is the brand mentioned when it is cited? | Same runs, answer text | The brand name is in the answer, not just the URL |

Run each prompt three to five times per engine and record the rate with its sample size ("cited 3/5"). AI answers are non-deterministic, so one run is an anecdote. Keep the same prompt set and the same wording month to month; changing the prompts resets the baseline.

---

## Common Mistakes

- Building a comparison page before a per-product pricing page
- Writing one "vs everyone" page instead of one page per rival
- Leaving prices out of the table for rivals you do not sell
- Publishing a template across dozens of rivals and calling it a program
- Ranking your product first without saying it is yours
- Judging a page on a single prompt run in a single engine
- Measuring citations and calling them recommendations
- Rebuilding the page after every format shift instead of re-measuring

---

## Related Skills

- **ai-seo**: The audit, structure, authority and monitoring layer this skill builds on. Read it for prompt sets, extractability and how to measure visibility.
- **competitors**: How to write the comparison and alternatives page itself: formats, sections, honesty rules, competitor data architecture. This skill decides which of those pages to build and when.
- **docs-as-marketing**: Documentation as a citation surface. Guides inside docs are that skill's territory, not this one's.
- **programmatic-seo**: The templating discipline for step 5, once a hand-written page in the set has earned citations.
- **pricing**: What the number on the pricing page should be. This skill only insists that there is one.
- **product-marketing**: The context file both skills read first.

---

## Sources and assumptions

- Dataset: 38,502 AI answers to 1,505 buyer prompts, 307,130 citations, five brands (Zapier, Lovable, Wise, Supabase, Cursor), seven AI engines, US, collected 2 to 11 September 2026, analysed by Kevin Indig for the Growth Memo and published 28 December 2026. Every percentage in this skill traces to that analysis.
- The dataset reports correlations from a short window in one market, with each brand's own prompts in the mix and engines pooled. No finding here establishes that publishing a page caused an engine to cite or mention a brand.
- The build order is a judgement on top of the evidence: pages are ranked by citation rate against effort, not by citation rate alone. Where a site already has one of the page types, the order skips it.
- The 130-to-1 comparison is one hand-written article against one programmatic page for the same rival, not a general ratio between the two formats.
- Platform behaviour changes. Check the study's date against the current behaviour of the engines the user cares about before repeating a rate as a forecast.
