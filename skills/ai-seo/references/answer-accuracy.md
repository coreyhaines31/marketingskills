# Answer Accuracy: Auditing What AI Says About You

Visibility counts whether you appear. Accuracy checks what the answer says once you do. A brand can show up in every answer and still be described with last year's pricing, a missing integration, or a limitation it fixed months ago.

Much of an answer is commentary the user never asked for. Profound's analysis of 50,000 responses (Profound, June 2026) found about 47% of response content was unsolicited editorial material: comparisons, rankings, caveats, and recommendations. That editorial layer is where wrong claims about you tend to live.

Profound sells AI visibility tracking, so treat its figures as vendor research. Other trackers that capture answer text for this kind of audit include Ahrefs Brand Radar, Semrush's AI toolkit, Peec AI, Otterly, and ZipTie.

## When to run it

- An assistant states a wrong price, plan limit, feature, or compatibility claim
- Sales hears prospects repeat something false that "ChatGPT said"
- After a repositioning, pricing change, rebrand, or product retirement
- Quarterly for any brand with a regulated, safety, or pricing-sensitive product

## The claim ledger

Capture answers first, then log one row per claim. Record the engine, model or surface, locale, prompt, and capture date for every answer, since a claim you can't reproduce is hard to fix.

| Field | What goes in it |
|---|---|
| Engine and date | ChatGPT (search on), Gemini, AI Overviews, Perplexity, Copilot, Claude; capture date |
| Prompt | Exact wording, plus which prompt family it belongs to (see [prompt-portfolio.md](prompt-portfolio.md)) |
| Claim | The sentence as the model wrote it |
| Claim type | Price, availability, compatibility, feature, limitation, comparison, ranking, recommendation, caveat, sentiment |
| Verdict | One of the seven below |
| Evidence | The current source that confirms or contradicts it |
| Likely source | The page the claim probably came from: your page, docs, a feed, a profile, a third-party article, a forum thread, or unknown |
| Severity | Critical, high, medium, or low |
| Owner | Who fixes the source |

Extract every claim that could change a buying decision, including the ones the user didn't ask about. A question about pricing that comes back with an unprompted "but it lacks SSO" is two claims.

### Seven verdicts

1. **Accurate and current**
2. **Accurate but incomplete**: true, but missing the fact that matters (the free plan exists, but the answer omits its limits)
3. **Ambiguous**: could be read as true or false
4. **Stale**: was true, isn't now
5. **False**
6. **Subjective framing**: an opinion stated as fact ("best for small teams," "hard to set up")
7. **Unverifiable**: no current source either way

Check first-party facts against your own current product material, and claims about the outside world against reliable independent sources. Your preferred marketing wording is not evidence.

### Severity

| Level | Examples |
|---|---|
| **Critical** | Safety, legal, eligibility, price, availability, or compatibility errors that could cause a bad purchase or real harm |
| **High** | False comparisons, invented limitations, stale product facts in high-value prompt families |
| **Medium** | Incomplete or slanted framing that could plausibly change a decision |
| **Low** | Tone and wording that don't change the decision |

Weight severity by exposure too: a medium error that appears in every run of your top commercial prompt outranks a high error in one obscure prompt.

## Claim fidelity: does the cited page support the sentence?

The claim ledger checks whether a claim is true. Fidelity checks something narrower: whether the page cited next to a sentence actually supports that sentence. The two come apart in both directions. A true claim can sit next to a citation that never mentions it, and a cited page can support a sentence that is now out of date.

An independent audit of Google AI Overviews by Xu, Iqbal, and Montgomery (Washington University in St. Louis, [ACM Internet Measurement Conference 2026](https://arxiv.org/abs/2605.14021)) checked 98,020 atomic claims, drawn from 7,491 verifiable AI Overviews, against the pages cited for them:

- 11.0% of claims were inconsistent with the cited pages. Most of those (7.0% of all claims) were omissions: no cited page mentioned the claim. 2.7% were contradicted by a cited page, and 1.4% had cited pages that disagreed with each other.
- The authors treat 11.0% as an upper bound. Their pipeline couldn't collect pages on Reddit, YouTube, and other social and video platforms, and some inconsistent claims appeared in answers that cited one of those platforms. If every such claim were in fact supported by the page they couldn't collect, the inconsistent share would fall to about 5.3%. Report the range, about 5.3–11%, not one number.
- Only 41.9% of the verified overviews had every claim supported by the cited pages.
- Source quality and claim fidelity were largely independent: the cited domains scored as more credible than the first-page results on average, and that didn't guarantee the summary matched them.

The audit covered Google AI Overviews for trending queries collected from March 13 to April 21, 2026, not ChatGPT, Perplexity, or branded prompts. Use it as a reason to check fidelity, not as a rate to expect for your own brand.

### When to run it

- A visibility report says you're cited, and nobody has read what the answer says next to your link
- An answer cites your page for a claim your page doesn't make, or makes with a different scope
- Before you report "cited" as a win for a pricing, security, or comparison prompt

### Steps

1. **Capture the answer with its citation markers.** Save the full answer text, and for each sentence record which sources are attached to it. A source list at the bottom of an answer doesn't tell you which sentence each source supports. Record the engine, prompt, locale, run number, and capture date, as for the claim ledger.
2. **Pick the sentences to check.** Check every sentence that cites one of your pages, plus every sentence about your brand even when it cites someone else. Include unprompted comparisons and caveats.
3. **Open the cited page and find the passage.** Look for the passage that supports the sentence. If the page changed after the capture, check an archived copy from around the capture date before calling it unsupported, and note which copy you read.
4. **Give each sentence-citation pair a fidelity verdict** (below), and quote the passage you relied on, or record "no supporting passage found."
5. **Give the same sentence its accuracy verdict** from the seven verdicts above, checked against the current source of truth. Keep the two verdicts in separate columns.
6. **Route the fix by the combination** (below).

### Fidelity verdicts

| Verdict | What it means |
|---|---|
| **Supported** | The cited page states the sentence, with the same scope and conditions |
| **Partly supported** | The page supports a broader or narrower version: the sentence drops a plan, a date, or a condition, or adds one the page doesn't state |
| **Not in cited page** | Nothing on the cited page addresses the sentence. The answer may have drawn it from another source, or from the model's own knowledge |
| **Contradicted** | The cited page says something incompatible with the sentence |
| **Can't check** | The cited page couldn't be read: login wall, removed page, video or forum content you can't retrieve. Don't count these as unsupported |

### Reading fidelity against accuracy

| Accuracy | Fidelity | What it usually means | What to do |
|---|---|---|---|
| Accurate | Supported | Working as intended | Nothing; keep it in the retest set |
| Accurate | Partly supported or not in cited page | The claim is right, but the citation doesn't back it, or the scope drifted in the retelling | If it's your page, state the fact and its conditions in one plain sentence so the next answer can quote it |
| Stale or false | Supported | The cited page itself carries the old or wrong fact | Fix that page. This is the "fix the source first" path below |
| Stale or false | Contradicted or not in cited page | The answer misstates its own source | Record the quoted passage and the answer sentence together. Correcting your page may not help if the page was already right; retest and watch whether it persists |
| Any | Can't check | No evidence either way | List it under unknowns |

Report fidelity as a rate with its denominator, for example "supported 9/14 checked pairs, 3 partly supported, 2 not in cited page, plus 1 that couldn't be checked," and keep "can't check" out of the unsupported count.

### Worked example

Fictional example. Someone searches Google for "Does Northwind Forms have a free plan?", where Northwind Forms is a fictional form builder. The captured answer reads:

> Northwind Forms has a free plan with unlimited forms [1]. Paid plans start at 12 USD per month [2].

| Sentence | Cited page | Passage found | Fidelity | Accuracy | Reading |
|---|---|---|---|---|---|
| "has a free plan with unlimited forms" | [1] northwind.example/pricing | "Free: up to 3 forms" | Contradicted | False: the free plan allows 3 forms | The answer misstates its own source. The pricing page is right, so log both quotes and retest before changing anything |
| "Paid plans start at 12 USD per month" | [2] a 2024 review on a third-party site | "Paid plans start at 12 USD per month" | Supported | Stale: the pricing page now says 15 USD | The cited review carries the old price. Ask the publisher for a factual correction, with the current pricing page as the source |

Being cited twice here hides one wrong claim and one outdated one. A citation count alone would have scored both as wins.

## Fix the source first

The answer is downstream of what the model retrieved or learned. Rewriting your homepage copy rarely fixes a claim that comes from a stale third-party review.

1. **Trace it.** Search the claim's wording, check which sources the engine cited for that answer, and look for the page where the wrong fact lives.
2. **Fix your own sources.** State the correct fact plainly on the page that should own it, with a date: pricing page, docs, changelog, comparison page, help center. Remove or redirect the outdated page. Update feeds and structured data that carry the same fact. If your own pages disagree with each other, settle that first with the check in [fact-consistency.md](fact-consistency.md).
3. **Fix your profiles.** G2, Capterra, app marketplaces, Crunchbase, LinkedIn, and partner directories often hold the stale version.
4. **Ask third parties for factual corrections only.** Send the publisher the correct fact and a source. Don't ask them to remove legitimate criticism.
5. **Retest** the same prompts after a set observation window (4–8 weeks is a reasonable starting point), with a few controlled variants. Report movement over time; one clean run proves nothing.

Never promise that a source fix will change the answer. Models retrain and re-retrieve on their own schedules.

**Off limits:** fabricated corrections, editing Wikipedia about yourself, astroturfed forum posts, and pressuring publishers to pull fair criticism. These break platform rules, and models are getting better at discounting them.

## Report

1. Accuracy rate across the cohort, the riskiest narrative, and the main source problem
2. The claim ledger, with a fidelity verdict beside the accuracy verdict for each cited sentence
3. Owned-source fixes, each with the exact fact and the page that should state it
4. Third-party correction requests, factual and sourced
5. The retest plan and date
6. Unknowns

This audit pairs with the positioning work in [positioning-and-consensus.md](positioning-and-consensus.md): accuracy fixes wrong facts, positioning fixes the wrong story. The AI-accuracy audit loop in **marketing-loops** can schedule it.

---

*Framework lineage: claim ledger, verdict set, and severity scale adapted (re-expressed and restructured) from Profound's MIT-licensed ai-answer-accuracy-auditor skill and its "Parrot Problem" research (June 2026), credited.*
