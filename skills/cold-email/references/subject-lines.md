# Subject Line Optimization

The subject line determines whether the email gets read, and with AI inbox summaries it is also half of what gets summarized. **Short, plain, internal-looking subject lines win.** The newest data favors a few concrete words over cryptic one-word subjects.

## Length: about 3 to 7 words

Sales.co's 2026 data (first emails to 823,711 recipient threads, checked 2026-12-21) by subject length:

| Words in subject | Human reply rate |
|------------------|------------------|
| 1 to 2 | 0.420% |
| 3 to 4 | 0.674% |
| 5 to 7 | 0.753% |

- Cryptic 1 to 2 word subjects did worst. Give enough words to name the topic.
- Mobile truncates at 30 to 35 characters, so put the topic first.
- Older open-rate studies favored 2 to 4 words (Lavender, Belkins). Opens are no longer measurable (see [benchmarks.md](benchmarks.md)), so weight the reply data.

## Internal Camouflage Principle

Subject lines that look like they came from a colleague, not a vendor, double open rates (Gong). Buyers mentally categorize before opening. If it looks like sales, it's filtered.

**High-performing examples:** "reply rates" · "trial delays for q3" · "hiring ops at acme" · "employee turnover" · "q2 forecast" · "new patients this spring" · "second page of results"

## Capitalization: lowercase wins

All-lowercase has highest open rates (Gong, 85M+ emails). Lowercase looks more personal/internal. For cold outreach specifically, lowercase beats title case. Title Case pitch copy ("Unlock Faster Growth") is a hard ban.

## Personalization: test the name, don't ban it

Older advice said a first name in the subject signals automation. Sales.co's 2026 data disagrees when the subject stays casual:

| Subject includes | Human reply rate with | Without |
|------------------|-----------------------|---------|
| Recipient's first name | 0.856% | 0.576% |
| Recipient's company | 0.737% | 0.615% |

These are observational, across many senders, so treat them as a reason to test, not a rule. **In each campaign, A/B two subjects:**

- **Name plus topic, casual and lowercase:** "{{companyName}} invoice backlog" or "{{firstName}}, invoice backlog"
- **Pure internal topic:** "invoice backlog"

Log which won in the ledger next to the step-1 slot. Contextual personalization (a pain point, competitor, or trigger event) still works and can sit inside either variant: use {{painPoint}}, {{competitor}}, {{commonGround}}.

Make sure every name variable has a fallback so an empty field doesn't produce a subject like ", invoice backlog".

## Questions: only when highly specific

Data conflicts: Belkins says questions perform well (46% open rate). Lavender says questions lower opens by **56%**. Resolution: **specific pain questions work** ("Need help with {{challenge}}?"), **generic questions fail** ("Quick question?" / "Have 15 minutes?"). Default to statements.

## Hard bans

Whatever the test, never use these:

- Fake "Re:" or "Fwd:" on a first email. Sales.co's data shows it lifting replies, and Sales.co itself flags it as misleading. It burns trust on the first real reply.
- "Quick question" or "Quick question?"
- Emojis
- Exclamation marks
- Title Case pitch copy
- Spam triggers ("free," "guaranteed," "act now"); see the spam-word lint in [deliverability.md](deliverability.md#spam-word-lint)

## What to Avoid

| Anti-pattern                                   | Impact                      |
| ---------------------------------------------- | --------------------------- |
| Salesy language ("increase," "boost," "ROI")   | -17.9% opens                |
| Urgency words ("ASAP," "urgent")               | Below 36% opens             |
| Excessive punctuation ("!!!" or "??")          | -36% opens                  |
| Numbers and percentages                        | -46% opens                  |
| Emojis                                         | Hurt B2B professionalism    |
| Pitching product in subject                    | -57% replies                |
| Empty/no subject line                          | +30% opens but -12% replies |
| Spam triggers ("free," "guarantee," "act now") | Deliverability risk         |

## C-Suite Subject Lines

Executives receive 300–400 emails daily, decide in seconds. They respond **23% more often** than non-C-suite when emails pass their filter (6.4% reply rate).

What works: ultra-concise, human, understated. "{{companyInitiative}}" · "thank you" · "an update" · "a question" · reference to a specific project or trigger event.

Anything "salesy" is immediately rejected.
