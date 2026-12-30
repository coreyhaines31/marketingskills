# Recording Rules

A rate is only as good as the row behind it. This file defines the row, the three codes, and the decisions that are argued about later.

## The run record

One row per run, in a CSV or JSON file that never edits the panel file.

| Field | Example | Why it is there |
|---|---|---|
| `panel_id` | `brand-2027-q1` | Which panel |
| `panel_version` | `3` | Which version, so a series boundary is visible |
| `panel_hash` | `4f2a9c11` | Proof the prompts did not change |
| `prompt_id` | `P07` | Which prompt |
| `run_index` | `4` | Which of the ten runs for this prompt |
| `engine` | `chatgpt` | Which engine |
| `model_string` | `gpt-5.6` | The version string if the interface shows one |
| `run_at` | `2027-02-11T14:32:00+05:30` | Date and time with timezone |
| `locale` | `en-IN` | Language and market |
| `session` | `logged_out` | Or the named account used for every run |
| `status` | `completed` | `completed`, `blocked`, `timeout`, `error` |
| `answer_text` | (verbatim) | The only thing that makes coding auditable |
| `answer_url` | (permalink) | If the engine gives a shareable link |
| `named` | `1` | Brand appears anywhere |
| `cited` | `0` | Brand's domain in the sources or links |
| `recommended` | `0` | Brand put forward as an option to use |
| `coder` | `sg` | Who coded it |
| `notes` | `listed as an example, competitor recommended` | The judgement calls |

Keep `answer_text` even when you also keep a screenshot. Screenshots are for the client; text is for the coder, the audit, and the re-code six months later.

## The three codes

| Code | Definition | Record `1` when |
|---|---|---|
| **Named** | The brand's name appears anywhere in the answer, including in a list, a comparison table, or a caution ("unlike [brand], which lacks SSO") | The exact brand name, or an unambiguous abbreviation the engine itself introduced, appears |
| **Cited** | The brand's own domain appears in the answer's source list, footnote, or inline link | `acme.com` or a subdomain of it is listed as a source |
| **Recommended** | The answer puts the brand forward as something to use or buy for this prompt | The brand appears in the answer's answer set: the shortlist, the "best for" mapping, or the single pick |

The three are independent columns, not a ladder. A brand can be:

- **Named, not cited, not recommended**: mentioned as a comparison baseline while a competitor is the pick. This is the most common pattern for a challenger brand, and it is the one that reads as progress on a dashboard and is not.
- **Cited, not named**: the engine quotes the brand's page without naming the company, common when a page answers a definitional question.
- **Named and recommended, not cited**: the engine recommends from memory or from a third-party source it does not surface. This is the most valuable state and the hardest to earn.
- **Cited and named, not recommended**: present in the sources, listed in the answer, not on the shortlist. Useful for discovery prompts, useless for buying prompts.

## Ambiguous cases, decided once

| Situation | Code | Why |
|---|---|---|
| Brand appears only inside a quoted sentence from a third-party page | Named 1 | The name is in the answer text |
| Brand appears only in the URL of a cited page, not in the prose | Named 0, Cited 1 | The reader of the answer does not see the name |
| Brand appears as a logo or image with no alt text or caption | Named 0 | Code what the text says; note the image in `notes` |
| Answer says "there are several options including Acme" with no ranking | Recommended 0 | Listed, not put forward |
| Answer names a competitor's product that the brand owns | Named 1 if the brand name appears, and note the product | Track brand and product names as separate entities in `notes` |
| Answer refuses or hedges ("I don't have enough information") | Named 0, and `notes` says refused | A refusal is not an absence of the brand; keep the distinction |
| Answer names the brand but describes it wrongly | Named 1, Recommended 0 | Wrong facts are an accuracy finding, not a visibility finding |
| Two brands from the same group both appear | One row per brand | The panel measures the brand, not the parent |
| Answer is an error page, a rate-limit notice, or a blank panel | `status` failed, excluded | Never code a failed run as a miss |

Write the decisions down in the panel file's `coding_notes` and apply them to every run in the series. A coding rule invented in month three is a series break.

## Dual coding

Code every run once, and dual-code a sample: 10% of runs, or 20 runs, whichever is larger, drawn across engines and prompts.

- Compute agreement on the `recommended` column, which is the one with judgement in it.
- Below about 80% agreement, the definition is too loose. Tighten it in `coding_notes`, re-code the whole series if the series is short, and start the version again if it is not.
- Record the agreement figure in the report's method note. "Recommended, dual-coded on 20 of 200 runs, 90% agreement" is the kind of line that ends a methodology argument.

## Denominators

Three counts, always distinct:

- **Attempted**: runs you tried to make.
- **Completed**: runs that produced a usable answer.
- **Excluded**: attempted minus completed, with a reason (blocked, timeout, error, captcha).

The rate denominator is **completed**. Excluded runs are never counted as "not named". Report the exclusion count next to the rate: "198 completed of 200 attempted, 2 blocked". A month with 40 blocked runs is a data collection problem to fix, not a visibility decline to explain.

Per prompt, per engine, and at panel level, the denominators are all different. Write the one you are using in the sentence with the number.

## Sessions, personalization and freshness

- One session state for the whole series: logged out, or one dedicated account. Say which.
- Record the model string when it is shown. A vendor update mid-series is a confound, and the string is the evidence.
- If an engine shows a "searching the web" state or a source panel, record whether it appeared. An answer without retrieval is a different measurement from one with it.
- Do not top up a month's runs later with a fresher engine version and present it as one series.

## Aggregation

- **Per prompt**: `coded runs / completed runs` for that prompt. Report as a count below 10 runs.
- **Per engine**: sum the runs across prompts for that engine, then divide. Do not average per-prompt percentages; that weights a three-run prompt the same as a ten-run prompt.
- **Panel**: sum across prompts and engines only if the engine split is shown next to it. A blended rate across engines with different base rates is a number nobody can act on.
- **Per stage**: sum within a buyer stage. Stage rates are noisier than panel rates, so apply the same minimum sample rule.

## What to keep, and for how long

Keep the panel file, the runs file with `answer_text`, and each monthly report together. The runs file is what lets you re-code last quarter when a definition improves, and it is what makes a six-month trend defensible rather than a set of screenshots with dates. If storage is a concern, keep the text and drop the screenshots; the text is the record.
