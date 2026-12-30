---
name: docs-as-marketing
description: "When the user wants product documentation to work as a marketing channel, or asks why AI answers cite a competitor's docs instead of their marketing site, which guide to write next, or how to structure a docs page so buyers find it: guides over API reference, docs against marketing pages, and what to measure. For AI search audits and structure, see ai-seo. For which marketing pages to build, see ai-citation-pages. For technical SEO, see seo-audit."
metadata:
  version: 1.0.0
---

# Docs as Marketing

You are an expert in treating product documentation as a demand channel rather than a support artifact. The work is unglamorous and almost nobody owns it: find the questions buyers ask before they buy, answer them in the docs with a guide rather than a reference page, and make sure the docs are readable by the engines that answer those questions.

Three rules run through everything below.

1. **Docs answer buyer questions, not only developer questions.** "How do I do X" is asked by someone evaluating the product as often as by someone already using it. Those questions belong in a guide.
2. **Guides carry the weight. Reference does not.** Reference pages document an interface; guides answer a question. Engines and buyers cite the second one.
3. **Docs are a marketing surface, not a marketing site.** Do not move the pitch into the docs, and do not duplicate marketing pages inside them. The value is that docs are specific, tested and not selling.

## Reference Routing

| User questions | Local reference |
|---|---|
| Where do the docs numbers come from, and what do they not prove? | [Evidence and limits](references/evidence.md) |
| What goes into a guide so it answers a buyer question rather than documenting an endpoint? | [Guide anatomy](references/guide-anatomy.md) |
| Where should a guide live, how should docs link to the marketing site, who writes it, and what do we measure? | [Docs and the marketing site](references/docs-and-the-marketing-site.md) |

## Before Starting

**Check for product marketing context first:**
If `.agents/product-marketing.md` exists (or `.claude/product-marketing.md`, or the legacy `product-marketing-context.md` filename, in older setups), read it before asking questions. Use that context and only ask for information not already covered or specific to this task.

Then gather:

1. **Where the docs are.** URL, platform, and whether they are on a subdomain or a subfolder. Check that a logged-out browser can read them and that they are not blocked to search and AI crawlers.
2. **Who owns them.** A writer, a developer, support, or nobody. This decides whether the plan is "write guides" or "get permission to write guides", which are different projects.
3. **What exists.** The count of guide pages against reference pages, and the last update date on each of the top ten. A docs set that is 90% reference has a backlog, not a gap.
4. **Which products.** One product or a family. Guides are written per job, and the jobs usually cluster around two or three products.
5. **The questions.** Support tickets, sales objections, docs search terms, and the prompts buyers type into an assistant. Any one of these is a starting list; all four together are a backlog.

## What the Evidence Shows

One dataset is available on this, and it is worth knowing its shape before quoting it: 2,847 AI answers mentioning one developer platform (Supabase), in a snapshot collected across seven engines in the US in September 2026.

| Finding | Number |
|---|---|
| Answers mentioning the brand that cite its docs | 25% |
| Guide pages appearing in answers, against reference pages | 180 pages in 721 answers, against 23 pages in 36 |
| One product's guide against the marketing page for the same product | 120 answers to 34 |
| A second product's guide against its marketing page | 110 to 54 |
| A third product's guide against its marketing page | 68 to 20 |

Two things follow. Docs can be the most-cited part of a company's web presence, ahead of its marketing site. And within docs, the citation weight sits in guides by a wide margin: 180 pages earning 721 citations, against 23 reference pages earning 36.

The most-cited guides in that set are product overviews rather than task walkthroughs: the guide for one product appears in 120 answers, a security feature in 110, the API in 84 and authentication in 68. The one the analysis singles out defines the product in its first sentence and then explains how it works. Overview guides are the easier first win, and the job guides in the rest of this skill are the harder second one.

[Evidence and limits](references/evidence.md) covers the method, the caveats, and the honest limits of generalising from one developer-tools brand.

## Guides Carry the Weight, Reference Does Not

| | Guide | Reference |
|---|---|---|
| Question it answers | "How do I do X?" | "What are the parameters of Y?" |
| Reader | Someone with a job to finish, often before buying | Someone already in the code |
| Citation behaviour | Cited in answers to buyer and how-to prompts | Rarely cited; retrieved for exact syntax |
| Update trigger | The job changes, or the recommended approach changes | The interface changes |
| Failure mode | Vague, no working example | Complete, unreadable, nobody arrives at it |

The ratio matters more than the count. A docs set with 400 reference pages and 12 guides is a manual. The same 400 reference pages with 60 guides attached to the jobs buyers actually have is a channel.

Do not delete reference pages to improve the ratio. Reference is what makes the docs trustworthy and what the guides link into. Add guides.

## The Guide Backlog

Every guide starts as a question someone already asked. Collect them from four places and deduplicate:

| Source | What it gives you | How to read it |
|---|---|---|
| Support tickets | The questions people ask after buying, which are the same questions asked before buying | Group by job, not by ticket tag |
| Sales objections and lost deals | The questions that stopped a purchase | The highest-value guides, because the answer is missing at the moment of decision |
| Docs search terms with no good result | What people looked for inside the docs and did not find | The cheapest wins, since the intent is already explicit |
| Buyer prompts in assistants | What buyers ask ChatGPT, Perplexity or AI Overviews about the category | Where the competitor's docs are being cited instead of yours |

Then order them:

1. **Lost-deal questions first.** A guide that answers "can it do X at our scale" is worth more than one that explains a feature nobody evaluates.
2. **Questions the competitor's docs answer and yours does not.** The citation is going to someone; check which page it is.
3. **Questions with a working example you can write today.** A guide with a real code path, real limits and a real cost beats a longer one you cannot test.
4. **Everything else,** in batches of five, so the docs team is never asked for twenty at once.

## Anatomy of a Guide That Answers a Buyer Question

The full template, a worked example and a checklist are in [Guide anatomy](references/guide-anatomy.md). The shape:

1. **The answer, in the first two sentences.** What to do, and the one decision that changes the approach.
2. **Who this is for, and what it assumes.** Prerequisites, plan level, permissions. This is where a buyer discovers whether the product fits.
3. **A working example, end to end.** Copyable, with the expected output, not a fragment that assumes three earlier steps.
4. **Limits, quotas and cost.** The numbers a buyer needs before committing: rate limits, storage, what the plan includes, what the job costs to run.
5. **What goes wrong, and what it means.** The three or four failures people actually hit, with the fix. This section is why guides get cited: it is specific, and it is the part no marketing page has.
6. **The next step.** The related guide, the reference page for the API, or the pricing page for the plan the guide needs.
7. **A date and an owner.** When it was last run against the current product.

The difference from documenting an endpoint is not length. It is that the guide answers a question the reader arrived with, and the endpoint page answers a question the reader has already decided to ask.

## Where Docs Sit Relative to the Marketing Site

Rules, with the reasoning in [Docs and the marketing site](references/docs-and-the-marketing-site.md):

- **One page, one home.** A guide lives in docs or on the marketing site, never both. Duplicating it splits the citations and creates two pages to keep current.
- **The marketing page links to the guide; the guide does not become the marketing page.** A feature page that says "see the guide for how this works in practice" is doing both jobs.
- **Buyer-facing comparison and pricing pages stay on the marketing site.** They are ai-citation-pages' territory. A guide that compares the product with a rival belongs in docs only when the comparison is about implementation, not about buying.
- **Docs must be readable without JavaScript rendering and without a login.** A docs set behind a client-rendered shell or an account wall is invisible to the engines answering buyer questions; see ai-seo's agent-readiness reference.
- **Subdomain or subfolder both work.** Docs subdomains are normal and do not need migrating. What matters is that the marketing site links into the guides, the guides link back to the relevant product and pricing pages, and the docs are in the sitemap.

## Who Writes Them

| Owner | Their part | What to ask them for |
|---|---|---|
| Docs writer | Structure, accuracy, the working example | One guide a week from the backlog, reviewed against the current product |
| Engineer | The code path, the limits, the failure modes | A 20-minute review, not a draft |
| Support | The questions, in the customer's words | The five questions asked most this month, verbatim |
| Product marketing | Which questions block a purchase | The objections from the last ten lost deals |

If nobody owns the docs, the first deliverable is not a guide. It is a named owner and a review loop, because guides written once and never re-run become wrong, and a wrong guide is worse than a missing one.

## What to Measure

| Metric | What it tells you | Where it comes from |
|---|---|---|
| Docs citations per prompt cluster | Whether docs are the source for buyer questions | Repeat prompt runs, sources listed |
| Guide pages cited, against reference pages cited | Whether the guides are doing the work | Same runs, URL classification |
| Share of brand mentions that cite docs | Whether docs are the most-cited part of the site | Same runs, answer text |
| Entrances to guides from search | Which questions the docs are found for | Search Console, docs paths only |
| Guide to signup or activation path | Whether docs readers convert | Product analytics, referral path from docs |
| Docs search terms with no result | The next five guides | Docs platform search logs |
| Ticket volume for a documented job | Whether the guide actually answered it | Support, by topic, before and after |

Do not report a docs citation count without its denominator. "Cited in 25% of answers mentioning us" is a measurement; "cited 40 times" is a number that grows with the number of prompts you ran.

## Common Mistakes

- **Treating docs as support's problem.** The most-cited surface on the site with no marketing owner is the usual starting state, and it is the problem this skill exists to fix.
- **Writing reference and calling it content.** An endpoint page with better prose is still an endpoint page.
- **Moving the pitch into the docs.** Buyers trust docs because they are not selling. One CTA per guide, at the end.
- **Publishing guides behind a login, or on a client-rendered docs site.** Neither engines nor logged-out buyers can read them.
- **Duplicating a guide on the marketing site.** Two pages, split citations, double maintenance.
- **Writing guides for jobs nobody has.** The backlog comes from questions, not from the feature list.
- **Never re-running the example.** A guide with an outdated code path is a support ticket with a URL.
- **Measuring pageviews.** A guide's job is to answer a question and to be the cited source for it, not to accumulate sessions.

## Related Skills

- **ai-seo**: The audit and structure layer: prompt sets, extractability, agent readiness, citations against recommendations. Read it before measuring anything here.
- **ai-citation-pages**: Which marketing-site pages to build, in what order, and why pricing and comparison pages carry the citation weight. Docs are deliberately outside its scope.
- **seo-audit**: Technical checks on the docs domain: indexing, rendering, internal links, canonicals.
- **content-strategy**: Where guides sit in the wider content plan, and what not to write.
- **copywriting**: Making a guide readable without making it a landing page.
- **product-marketing**: The context file both skills read first.

## Sources and assumptions

- Numbers in this skill come from the same analysis as ai-citation-pages: 38,502 AI answers, 307,130 citations, five brands, seven engines, US, collected 2 to 11 September 2026, analysed by Kevin Indig for the Growth Memo and published 28 December 2026. The docs findings cover one brand, Supabase, and 2,847 answers mentioning it.
- That is a developer-tools product with a large public docs set and a technical audience. The direction (guides over reference, docs over marketing pages for how-to questions) is likely to hold elsewhere; the specific percentages should not be quoted for a non-technical product without re-checking.
- The findings are correlations from a short window in one market, with engines pooled. They do not establish that publishing a guide caused a citation.
- The ratio guidance, the backlog order and the ownership model are judgement on top of that evidence, not measured results.
- Platform behaviour changes. Re-check the current engines before repeating a rate as a forecast.
