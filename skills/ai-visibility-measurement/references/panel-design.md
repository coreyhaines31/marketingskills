# Panel Design

A panel is a fixed list of buyer prompts, run the same way every time, so that two months are comparable. Everything downstream inherits its weaknesses, so this is the file to get right before running anything.

## What a panel is, and is not

- It is **a sample of demand**, not a list of your keywords. If the prompts do not resemble what a buyer types, the rate measures an audience that does not exist.
- It is **frozen**. The same prompt text, the same engines, the same run count, month after month.
- It is **versioned**. Any change produces a new version, and the old series ends. A panel that quietly changes is a panel that cannot show a trend.

## Where prompts come from

| Source | What it gives you | The caveat to carry |
|---|---|---|
| Search Console queries | The closest thing to real demand, with volume | Search Console has no per-query AI dimension, so it tells you what people search, not what they ask an assistant. Rewrite the query as a sentence a buyer would type. |
| Sales call notes and recordings | The questions that decide deals, in the buyer's words | Small n, and one rep's calls skew to one objection. Collect from at least three people. |
| Support tickets and chat logs | The problems buyers bring after they shortlist you | Skews to existing customers, so it under-represents discovery-stage prompts. |
| Review sites and forums (G2, Capterra, Reddit) | Category language, competitor mentions, "X vs Y" phrasing | Skews to the loudest users. Use it for wording, not for weighting. |
| The client's own "best [category]" and comparison pages | The intents the category competes on | Do not copy the client's headline claims into prompts; a prompt that contains the answer is not a test. |

Each prompt keeps a `source` field pointing at the row it came from (query, call date, ticket ID). When someone asks why P07 exists, the answer should be a link, not a memory.

## Buyer stages

Spread prompts across stages, and report rates by stage as well as overall. A brand at 60% on discovery and 5% on comparison has a different problem from one at 30% on both.

| Stage | Prompt shape | Example |
|---|---|---|
| Problem aware | "How do I [solve the problem]?" | "How do I stop losing track of invoices across three tools?" |
| Category aware | "What is the best [category] for [situation]?" | "What is the best invoicing tool for a five-person agency?" |
| Comparison | "[A] vs [B]" or "[A] alternatives" | "[Competitor] vs [Competitor], for a small team" |
| Priced | "[Brand] pricing", "is [brand] worth it" | "How much does [brand] cost for 10 users?" |
| Brand specific | "[Brand] reviews", "is [brand] any good" | "Is [brand] reliable for agencies?" |

**Report brand-specific prompts as their own series.** They name the brand in the question, so "named" is 100% by construction and the useful codes there are cited, recommended, and what the answer says about the brand. Mixing them into the panel rate inflates it.

## How many prompts

The panel has to be small enough to run monthly and large enough for the panel-level rate to mean something.

| Prompts | Runs per prompt | Runs per engine | What the panel rate can support |
|---|---|---|---|
| 10 | 3 | 30 | A direction, reported as counts. Not a rate. |
| 12 | 5 | 60 | A rate with a wide interval, month to month |
| 20 | 10 | 200 | A rate with a usable interval, and month-over-month testing |
| 20 | 10 | 200 per engine | The above, per engine, if the budget allows two engines |
| 30 | 10 | 300 | The above, with stage-level rates that are not just noise |

Cost is prompts × runs × engines. Twenty prompts on three engines at ten runs is 600 answers a month; that is a real budget in time or tool spend, and it is the number to quote before starting rather than discovering at month two.

Fewer engines with more runs beats more engines with three runs each. A rate you cannot distinguish from noise on four engines is four unusable numbers.

## Freezing and versioning

Keep the panel as a JSON file next to the runs. Minimum fields:

```json
{
  "panel_id": "brand-2027-q1",
  "version": 3,
  "frozen_at": "2027-01-05T09:00:00+05:30",
  "engines": ["chatgpt", "perplexity"],
  "runs_per_prompt": 10,
  "hash": "4f2a9c11",
  "prompts": [
    {
      "id": "P01",
      "stage": "category",
      "text": "What is the best invoicing tool for a five-person agency?",
      "source": "gsc:invoicing tool for agency|2026-11-14",
      "added_in_version": 1
    }
  ]
}
```

The hash is over the canonical JSON of `prompts`, `engines` and `runs_per_prompt` with keys sorted and whitespace stripped. Recompute it whenever the file changes and record it on every report. Two reports with different hashes are two series, and the report says so.

**Version bump rules:**

- Wording change to an existing prompt: new version, new hash, series restarts. Do not "improve" a prompt mid-series.
- Adding prompts: new version. If the old prompts stay untouched, the old per-prompt series can continue, but the panel-level rate cannot be compared across the change without restating the denominator.
- Retiring a prompt: new version, same rule.
- Engine added or dropped, or run count changed: new version.

## Changing a panel without losing the trend

When the panel has to change (a product renamed, a prompt stopped being a real question), run both versions for one month. The overlap month is the only way to show the step change was the panel and not the brand. Cost it in before you do it, because it is double the runs for one month.

## Sessions and engines

- **Pick engines the buyer uses, by name**, and keep the list stable. "AI search" is not an engine.
- **Hold the session state constant**: logged out where the engine allows it, or one dedicated logged-in account used for every run. Mixing the two turns a personalization change into a visibility change.
- **Record the model or version string** when the interface shows one. A vendor model update can move every number in the panel without anything changing on the site, and that string is how you show it was the engine.
- **Record the locale and the language** of each run. A panel run in a different country is a different panel.

## Panel file hygiene

- One file per brand, in the client's own repository or folder, not in a spreadsheet someone will sort.
- The runs file sits beside it and never edits the panel file.
- Every report quotes `panel_id`, `version` and `hash`. A reader should be able to tell whether two reports are comparable before reading a single rate.
