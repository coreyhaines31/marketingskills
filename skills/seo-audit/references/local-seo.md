# Local SEO

Use this reference when the audit or request is about a local business: Google Business Profile, the map pack, citations, reviews, or location pages.

Help local customers find the right business and turn searches into qualified calls, bookings, and visits. Diagnose the specific location and search context before prescribing changes.

## Start With the Business Model

Read existing product context at `.agents/product-marketing.md` (or `.claude/product-marketing.md`, including older `product-marketing-context.md` setups). Ask only for missing facts relevant to the request:

- Business type: customers visit a storefront, staff travel to customers, both, or online only.
- Actual operating locations, staffed hours, service coverage, services, and capacity.
- Website and profile URLs; ownership, verification, duplicates, suspensions, or recent moves.
- Desired outcome and available evidence: qualified calls, bookings, visits, profile performance, Search Console, and location-level conversion data.

Use the requested scope. A profile description request needs a description, not a compulsory full audit. Without access, provide a provisional plan and identify the evidence needed; never report invented profile findings.

For profile eligibility, address visibility, duplicates, categories, and current feature availability, read [profile-and-citations.md](local-seo-profile-and-citations.md). An online-only business needs a different SEO plan. A service area is not a collection of extra storefronts.

## Diagnose the Local Search Problem

Keep the two surfaces separate:

| Surface | Inspect | Evidence to retain |
|---|---|---|
| Maps / local pack | Correct profile, query relevance, searcher distance, reputation | Query, observation date, search location, device/context, profile URL |
| Organic website results | Indexation, relevant location/service page, content, internal links | Query, page URL, Search Console data where available |

Google describes local ranking through relevance, distance, and prominence. Distance varies with the searcher's location; a larger declared service area does not establish a nearer physical location. Do not promise a top-three placement or a fixed ranking uplift.

Compare like with like: the same queries, locations, observation method, and time window. A single search from the owner's office is not evidence of visibility throughout a city. Separate branded from non-branded demand and label estimates, observed facts, and hypotheses.

Prioritize the constraint supported by evidence:

1. Wrong, ineligible, duplicate, unverified, or suspended profile: resolve the actual issue before adding promotional content.
2. Customers cannot contact or visit correctly: repair location facts, hours, destination links, and conversion paths.
3. Relevant demand is not represented: improve accurate categories, service information, and useful location pages.
4. Weak trust or discovery: address genuine customer feedback, relevant citations, and earned local mentions.

## Improve the Profile and Citation Record

Use [profile-and-citations.md](local-seo-profile-and-citations.md) for the requested profile or listing work. Produce field-level edits grounded in real business facts, with the existing value, proposed value, reason, and missing verification.

Build a canonical location record for the real-world name, public contact details, customer-facing hours, profile ID, and matching location URL. Keep a private operating address separate when customers do not visit it. Never publish a hidden home address merely to satisfy a citation checklist.

Citation cleanup should resolve conflicting identities and customer-facing information. Prioritize relevant maps, local/chamber, and industry listings customers actually use. Correct existing records and merge true duplicates through supported processes before creating more listings. For a software product directory campaign, use directory-submissions; its launch prerequisites and incentive rules are not a local Google review policy.

## Earn and Respond to Reviews

Ask customers with genuine experiences for honest feedback through a neutral request and the correct location's review link. Do not select only happy customers, buy reviews, offer incentives, require particular wording, or promise removal of criticism. Google's rules differ from other review platforms (see the referrals skill's review programs reference); read the current [Maps review policy](https://support.google.com/contributionpolicy/answer/7400114?hl=en-GB).

Example request: "Thanks for choosing [business]. If you'd like to share your experience, you can leave a review here: [location review link]. We welcome your honest feedback."

Reply specifically and courteously. For a complaint, acknowledge the concern and offer an appropriate private contact path without exposing customer, medical, financial, or job details. Report a policy violation through the platform's process; an unfavorable genuine opinion is not automatically removable.

Track recurring feedback and service improvements alongside review volume and recency. A rating target must not become a staff quota for soliciting specified review content.

## Check AI Assistants as Separate Surfaces

People also ask ChatGPT, Gemini, Claude, Perplexity, and Google's AI features for a local business. These surfaces rarely agree, so never report one of them as "AI" and never infer it from the map pack.

**They pick different businesses.** Yext compared 491,972 local questions put to Gemini, OpenAI, Perplexity, and Anthropic: all four put the same business first in 4% of cases and four different businesses first in 48%. The map pack is a different list again. Across 25 local categories, a median 10% of the businesses ChatGPT named were in Google Maps' top 3 for the category (Cited).

**They read different pages.** Two studies sorted the pages each app cited. Their categories differ, so compare the pattern, not the percentages:

| App | Yext (Feb-Aug 2026) | Cited (Nov-Dec 2026, 12 local industries) |
|---|---|---|
| ChatGPT / OpenAI | Directories 41%, businesses' own sites 27% | Directories and ranking or "best of" sites 74% |
| Gemini | Own sites 42%, directories 29% | Directories and ranking sites 48%, own and other sites 46% |
| Claude / Anthropic | Own sites 33%, directories 26%, review sites 21% | Directories and ranking sites 39%, Yelp 30% |
| Perplexity | Directories 33%, own sites 32% | Not tested |
| Google AI Mode | Not tested | Google Business listings 90% |
| Google AI Overviews | Not tested | Own and other sites 54%, directories and ranking sites 25% |

**What goes with being named:**

- **Review volume and recent pace, more than star rating.** Businesses that all four engines put first had a median of 568 reviews and about 12 new ones a month, against 19 and about 2 for the typical business. The highest-rated business in a list came first only 40% of the time (Yext). That is a pattern across all categories, not a target; compare with the businesses named in the same city and category. Volume is no guarantee: 47% of businesses with more than 1,000 reviews were never named (Seeably). Stay within the review policy above.
- **A website.** 17.5% of businesses with one were named, against 4.4% without (Seeably).
- **Local pack presence.** Businesses in the pack were recommended 3.5 times as often as those outside it (Insites). It helps, but most businesses that AI names still aren't in the top 3.

**What to put last.** Insites, which tested ChatGPT and Perplexity only, found no meaningful link between being named and page speed or Core Web Vitals, only a weak one for llms.txt, and none between FAQ schema and being recommended. Fix these for their own reasons, not as a way into AI answers.

To check a location:

1. Write 3 to 5 questions a customer would ask, such as "best [category] in [city]" and one for a specific service.
2. Ask each app the same questions several times, each in a fresh signed-out or temporary chat with the location set where the app allows it. Answers change between runs and can be personalized, so record how often the business is named (such as 3 of 10), not one result.
3. For each app, record the date, who is named, and every page cited.
4. Sort the cited pages by type. Correct or claim the listings that appear, starting with the pages that recur. For third-party lists worth earning a place on, use public-relations. Where the app cites businesses' own pages, improve the matching location or service page as below.
5. Report each app on its own row, beside the map pack result for the same area. Repeat with the same questions, about monthly, and log what changed in between.

These studies show what goes together, not what causes it, and all four publishers sell in this market: Yext, Insites, and Seeably sell software, and Cited is an agency. Local answers change quickly, so check the business's own category and city before acting on a figure.

## Build Useful Location and Service Pages

Read [location-pages-and-measurement.md](local-seo-pages-and-measurement.md) when building pages, preparing local schema, or measuring results.

Give each real location a useful destination. A service-area page describes verified service coverage; it must not imply an office that does not exist. Publish a city page only when it adds meaningful local information, evidence, or customer utility. Swapping city names in duplicated text does not create that value.

Route implementation details to the relevant existing skill:

- **The rest of this skill (seo-audit):** crawling, indexing, redirects, speed, and technical diagnosis.
- **site-architecture:** location hierarchy, navigation, and internal links.
- **programmatic-seo:** scaling a justified page pattern backed by real data.
- **schema:** markup implementation after choosing accurate, public business facts.
- **ai-seo:** visibility in AI answers when that is part of the request.

## Return a Decision and an Actionable Artifact

For an audit or plan, return:

1. Business model and the specific location/search surface assessed.
2. Findings with source, date, customer impact, confidence, and missing evidence.
3. Prioritized changes with a responsible owner and a way to verify completion.
4. The requested artifact: field edits, citation cleanup table, review drafts, location-page outline, or measurement plan.
5. Follow-up measures tied to qualified customer actions rather than rankings alone.

For narrow requests, deliver the artifact directly and state only the relevant assumptions. Drafting a plan does not itself authorize profile changes, messages to customers, or directory submissions; follow the user's existing authorization for execution.

## Sources

Check current platform rules when a recommendation depends on them. The references link directly to the relevant Google documentation, including retired Q&A functionality and the distinction between Schema.org validity and Google rich-result eligibility.

Studies behind the AI assistant section, checked 2026-12-25:

- [Yext: Four AIs, one question, four different answers](https://www.yext.com/research/articles/four-ais-four-different-answers/) (September 2026)
- [Insites: What AI uses to choose local businesses](https://insites.com/blog/what-ai-uses-to-choose-local-businesses-and-what-it-ignores/) and [its llms.txt and schema breakdown](https://insites.com/blog/why-ai-optimisation-tricks-like-llms-txt-barely-move-the-needle/) (10,000 US businesses, ChatGPT and Perplexity, 2026)
- [Seeably: AI never names 6 in 7 local businesses](https://seeably.ai/research/ai-local-visibility-2026) (6,682 businesses, 25 US markets, October 2026)
- Cited: [the sites each AI app cites](https://cited.io/who-ai-cites/sources-by-app) (9,727 cited pages) and [AI picks against Google Maps' top 3](https://cited.io/who-ai-cites/ai-picks-vs-maps) (25 categories), CC BY 4.0, November-December 2026
