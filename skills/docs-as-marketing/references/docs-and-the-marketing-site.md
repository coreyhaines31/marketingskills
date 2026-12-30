# Docs and the marketing site

Where a page lives decides who maintains it, which surface gets the citation, and whether the marketing site or the docs becomes the place buyers land. These rules keep that from being decided by accident.

## One page, one home

| The page | Where it belongs | Why |
|---|---|---|
| How to do a job with the product | Docs, as a guide | It needs code, limits and failure modes, which only docs carry credibly |
| What the product is and who it is for | Marketing site | It is a positioning page, not an instruction |
| Pricing, with a number per product | Marketing site | Buyer-facing pricing pages are ai-citation-pages' territory |
| Product against a named rival | Marketing site | A buying comparison, not an implementation one |
| How to migrate from a rival | Both, deliberately: a marketing migration page and a docs migration guide, cross-linked | The buying case and the steps are different pages for different readers |
| Limits, quotas, API surface | Docs, as reference | Reference is the source of truth the guides cite |
| A pricing guide per product: what the meter counts, what the plan includes, worked cost examples | Docs, linked from the pricing page | In the study's brand, per-product pricing guides in docs were cited in 24, 19 and 8 answers for three products, alongside the pricing page |
| Changelog and release notes | Docs, if buyers read them; marketing site if they are the announcement | Pick one and link the other |

If the same content exists in both places, pick one, redirect or canonicalise the other, and link across. Two copies split the citations between two URLs and guarantee one goes stale.

## Linking, in both directions

- **Marketing to docs:** every feature page links to the guide that shows the feature doing a job. Not "read the docs", which links to a homepage: the specific guide.
- **Docs to marketing:** each guide links to the pricing page for the plan it needs, and to the product page for the feature it uses. One link each, at the end.
- **Docs to docs:** guides link to the reference pages they depend on, and reference pages link up to the guides that use them.
- **No orphan guides.** A guide with no inbound link from the marketing site or another guide will be found late or not at all.

## Rendering and access

- Docs must be readable without JavaScript rendering. A client-rendered docs shell is invisible to crawlers that do not execute scripts and to assistants fetching the page directly.
- Docs must be readable logged out. A docs set behind an account wall loses the buyer who is still deciding.
- Check the crawler rules deliberately: search crawlers and AI search crawlers should be allowed; training crawlers are a separate decision. See ai-seo's agent-readiness reference.
- Keep the docs in the sitemap, and keep the guide URLs stable. A guide that moves loses the citations it earned.

## Subdomain or subfolder

Both work, and moving a docs site is usually not worth the risk. What matters:

- The marketing site links into the guides, so the docs are not a separate island.
- The docs link back to the pricing and product pages that the guides depend on.
- The docs are in a sitemap, and the guide URLs are indexable.
- If the docs are on a subdomain, add the subdomain to Search Console as its own property so its queries are visible.

Do not migrate a working docs site to a subfolder for SEO reasons alone. The internal linking is the part that was missing, and it can be fixed without a migration.

## Ownership and the review loop

| Role | Owns | Cadence |
|---|---|---|
| Docs owner (writer, or a named engineer) | The backlog, the template, the run date on every guide | Weekly, one guide from the backlog |
| Engineering reviewer | The code path, the limits, the failure modes | 20 minutes per guide, before publish |
| Support | The question list, in the customer's words | Monthly, top five questions |
| Product marketing | Which questions block a purchase | Per release, and from lost deals |
| Marketing | The link from feature pages to guides, and the measurement | Monthly |

If there is no owner, the first job is appointing one. Guides written in a burst and never re-run become wrong, and a wrong guide costs more trust than a missing one.

## Measurement, in order

1. **Baseline.** Count guide pages against reference pages, and run five buyer prompts in the docs' category to see whether the docs are cited at all today.
2. **Coverage.** Guides published against guides in the backlog, by job, not by word count.
3. **Citations.** Per prompt cluster: is a docs URL among the sources, and which page.
4. **Share of mentions.** Of the answers that mention the brand, what share cite docs. This is the number the study reports for one brand, and the one to track against your own baseline.
5. **Path to product.** Do docs readers sign up, activate or convert at a different rate from other organic visitors? Product analytics, not the docs platform.
6. **Deflection.** Ticket volume for a documented job, before and after. The clearest evidence that a guide answered the question.

Report citations with their denominators and sample sizes. One run of one prompt is not a measurement, and a citation count without the number of prompts behind it cannot be compared month to month.

## Migration and rewrites

- Rewriting an existing guide: keep the URL. A rewritten page at a new URL starts from nothing.
- Splitting a long reference page into guides: keep the reference page, and link the new guides from it. Deleting reference to improve the guide ratio loses the pages the guides cite.
- Retiring a guide: redirect to the closest replacement, never to the docs homepage.
