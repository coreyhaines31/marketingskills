# CRM Extracts

What to read out of the CRM before writing a single line of copy, and how to turn the messy parts into something you can segment on.

Read-only. Extract to a working table (CSV or a sheet) and keep the CRM as the source of truth. Never update, merge, or delete records while building a list: a merge is hard to undo and it can move records a rep is working.

## 1. Closed-lost opportunities

| Field | Why it matters | If it is empty |
|---|---|---|
| Close date | The clock starts here. A loss older than 18 months is a different conversation from one 5 months old | Use the last activity date on the deal |
| Amount | Which losses are worth re-opening. A 4k loss does not justify a custom email | Use the band from the deal's stage or the account's other deals |
| Loss reason | The segment key. This is the field the whole motion depends on | Reconstruct from notes (below) |
| Loss notes | The only place the real reason usually lives | Read the last three emails in the thread |
| Competitors named | The raw material for the competitor map | Recover from notes and the thread |
| Contact roles | Who was the champion, who was the blocker, who left | Use the most engaged contact in the thread |
| Stage at close | A loss at proposal is a different loss from one at discovery | Note it as unknown rather than guessing |
| Owner | Whether the account belongs to someone who is still here | If the owner has left, the record is usually orphaned and fair game |

**Pull also the deals marked "no decision".** They are the most common real outcome and the most re-approachable, because nothing was chosen. Most teams bury them in the same bucket as a competitor loss, which is why they never get worked.

## 2. Churned accounts

| Field | Why it matters |
|---|---|
| Cancel or churn date | Sets the timing window. Under 3 months is still habit; 6 to 18 months is when the replacement's renewal lands |
| Tenure | A 4-year customer who left is a different message from a 3-month one |
| Plan and ARR | Whether the win-back is worth a custom email or a sequence |
| Exit reason or survey answer | The segment key, and the honest angle |
| Usage in the last 90 days | Low usage before churn means the product never landed; that is a different fix from price |
| Support tickets in the last 90 days | An unresolved ticket before churn is a concrete thing to name |
| Where they went | If the record says, the angle is displacement. If not, ask in the sequence |
| Whether the company was acquired or shut | A churn that was an acquisition is a champion move, not a loss |

## 3. Past customers at new companies

The highest-yield extract, and the one most CRMs answer worst.

- Start from every contact on a won deal, not just the primary one. Users who moved are as good as buyers who moved.
- Match the contact's email history across records: same person, new domain, is the strongest signal you have.
- For each match, record the new company, the new title, the date you checked, and the source URL.
- Verify at the source. A CRM field that says where someone works is a record of where they worked when the field was last edited.

Do not automate the "did they move" step past a first pass. Job-change data goes stale within weeks, and a message to someone's old employer that congratulates them on a new job is the worst possible first impression.

## 4. Open deals that went dark

- Last activity date, 60 days or more, no closed-lost reason set.
- Stage when it went quiet, and who stopped replying.
- Whether the champion left the company. If they did, the deal is not dark, it is dead, and it belongs in the champion-move segment.
- Whether there is any new fact since. If there is none, the honest email is a closing question, not a pitch.

## 5. Never-worked inbound

Usually the largest and cheapest segment in the file.

| Source | What to pull | The angle |
|---|---|---|
| Form fills and demo requests | Date, message text, owner, last touch | Their original question, answered late |
| Trial signups | Signup date, activation, whether they ever got a follow-up | What they did in the trial, if the product records it |
| Event scans and badge lists | Event, date, session if known | What they came to hear |
| Chat and WhatsApp transcripts | The actual question they asked | The answer, and the apology for the delay |
| Newsletter replies | The reply text | Whatever they asked |

Screen these for age. A 4-year-old form fill with no contact since is not a warm lead, it is a stranger whose email you happen to hold.

## 6. Displacement, per account

For every account, two facts: what you replaced when you won, and what replaced you when you lost. Roll them up by competitor. This table is the input to the competitor map and to the decision about which losses are worth re-opening, since you can only re-approach a competitor loss when you can name something that changed.

## Normalizing loss reasons

Picklist values are usually written by whoever built the CRM, not by the person who lost the deal. Normalize into six buckets you can count, and keep the original text next to the normalized one.

| Normalized | Typical raw values | Re-approachable? |
|---|---|---|
| **No decision** | no decision, stalled, went dark, timing | Yes, with a trigger |
| **Timing or budget** | not now, budget frozen, next year, hiring freeze | Yes, at the anchor date |
| **Chose a competitor** | lost to X, competitor, went with | Only with a new fact |
| **Fit** | wrong size, missing integration, not a fit | No, unless the product changed |
| **Internal build** | built in house, engineering built it | Rarely, but worth one email at their next hire |
| **Price** | too expensive, over budget | Only with a new plan or packaging |

Two calibration rules. If more than a third of the losses have no reason at all, say so in your output rather than reporting clean segment counts that are really guesses. And if "price" is more than half the losses, the picklist is probably absorbing every uncomfortable conversation, so read the notes before you believe it.

## Reconstructing a missing reason

In this order, stop at the first that gives an answer:

1. The loss notes field.
2. The last three emails or call notes in the thread.
3. The exit survey or cancellation form, for churn.
4. The next deal with the same account, if they came back.
5. The pattern across the same rep, segment, or quarter.

If none of them answers, the row goes in an "unknown" bucket. Unknown is a legitimate bucket. A guessed reason is not, because the whole message is built on it.

## Hygiene checks before you trust the numbers

- Duplicate companies under several domains, especially after a rebrand or an acquisition.
- Contacts with no activity for years but a live-looking email.
- Records owned by departed reps, which are usually unworked and unowned.
- Test records, internal accounts, competitors, and your own domains.
- Deals with an amount but no contacts, and contacts with no deals. Both are common and both distort segment counts.
- A CRM where the "customer" stage includes trials. Recount before you claim a customer base size.

Write the counts you started from and the counts after cleaning into the output. A list that shrinks from 4,000 to 700 is a finding, not a failure.
