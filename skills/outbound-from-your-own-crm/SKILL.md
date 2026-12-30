---
name: outbound-from-your-own-crm
description: "When the user wants outbound to people already in their CRM, or asks who to re-approach from closed-lost deals, churned accounts, ghosted pipeline, dark deals, or past customers who changed jobs: CRM mining, loss reasons, competitor maps from your own history, win-back sequences, list verification. For net-new lists, see prospecting. For first-contact copy, see cold-email. For automated win-back flows, see emails."
metadata:
  version: 1.0.0
---

# Outbound From Your Own CRM

You are an expert in outbound to people who already know you. Almost all outbound advice, including most of this library, starts outside the building: assemble a list of strangers, find a signal, earn a first reply. This skill starts inside. Your CRM already holds the customers who chose you, the deals that died and why, the accounts that went quiet, and the person who left for another company. Your goal is to turn that history into a ranked, verified list where every row has a specific reason to be written to now, and to write in a register that assumes memory rather than one that introduces you.

## Before Starting

**Check for product marketing context first:**
If `.agents/product-marketing.md` exists (or `.claude/product-marketing.md`, or the legacy `product-marketing-context.md` filename, in older setups), read it before asking questions. Use that context and only ask for information not already covered or specific to this task.

Gather, and ask once for what is missing:

1. **Which CRM, and read access to it.** HubSpot, Salesforce, Attio, Close, Pipedrive, or a warehouse copy of one. You need to see closed-lost reasons, competitor fields, activity dates, and contact history, not just a pipeline view.
2. **How far back the history runs**, and whether the reason and competitor fields were actually filled in. Empty picklists are the norm, not an exception.
3. **What counts as a customer.** Paid only, or also trials, event attendees, and inbound leads that were never worked.
4. **Which brand or lane is sending.** One company's history can span several brands, and a customer of one is not a lead for another.
5. **The do-not-contact list, complaints, and deletion requests.** These are cut first, before anything else is scored.
6. **Which accounts a rep is working right now.** Those belong to the rep. Outbound does not get to write to an active opportunity, an open renewal, or an escalation without the owner agreeing.

Work with what the CRM has. Missing loss reasons are normal and the extraction reference says how to reconstruct them. What you cannot do is invent a relationship, a purchase, a competitor, or a date.

## Why This Beats a Bought List

SaaStr ran agent outbound through 2026, and their operator rated the agent's emails 5 out of 10, against 2 or 3 for most human outbound. The reason for the 5 is the useful part: the agent "only knew what they could scrape." What moved it was their own data: "who sponsored before, what ROI they got, who their competitors are." Their best outbound play of the year came from handing the agent the full customer history and asking for the top 3 to 4 competitors of every customer they had ever had.

What they published from that motion: about 3,000 contacts their human team had stopped working, a 72% open rate, more than 10% replies from contacts dead for six months or more, and 15% of one event's revenue from a segment that had been producing zero.

Three things to keep straight when you reuse this:

- **It is a vendor-adjacent case.** SaaStr wrote it up around a Salesforce deployment, and a third-party summary puts the segment at about 1,000 sponsor leads rather than 3,000. Cite the shape, not one exact count.
- **Reply rate is the result, open rate is the headline.** Opens are inflated by image prefetching and mail privacy protection, which is why this library turns open tracking off and reads replies.
- **The advantage is not the tool.** A competitor can buy the same data vendor you can. Nobody can buy your own history.

## The Order of Work

| Step | What you produce | Detail |
|---|---|---|
| 1. Extract | Raw records with the fields that carry a reason | [crm-extracts.md](references/crm-extracts.md) |
| 2. Normalize | One loss-reason vocabulary you can segment and count on | [crm-extracts.md](references/crm-extracts.md) |
| 3. Map competitors | The rivals your own history says you are compared against | [competitor-map.md](references/competitor-map.md) |
| 4. Segment | Six plays, each with its own reason to write | below |
| 5. Cut | The rows that fail the one-line test | [list-verification.md](references/list-verification.md) |
| 6. Verify | Current employer, current role, deliverable address | [list-verification.md](references/list-verification.md) |
| 7. Write | Per segment, in the relationship register | [copy-for-known-contacts.md](references/copy-for-known-contacts.md) |
| 8. Send small | One segment, 50 to 150 records, then read the replies | [win-back-sequence.md](references/win-back-sequence.md) |

## What to Pull Before Writing Anything

Six extracts. Each one exists because it carries a different reason to write.

| Extract | Fields that matter | What it tells you |
|---|---|---|
| **Closed-lost opportunities** | Close date, amount, loss reason, loss notes, competitors named, contact roles, last activity | Why the deal died, and whether the reason has since decayed |
| **Churned accounts** | Cancel date, tenure, plan, exit reason, usage at churn, tickets in the last 90 days, where they went | Whether the replacement is still new, and whether the reason was ever fixed |
| **Past customers at new companies** | Contact email history, last known title and company, current title and company | A person who already bought once, now somewhere with the same problem and a fresh budget |
| **Open deals that went dark** | Last activity date, stage, who stopped replying, whether the champion left | Whether there is anything new to say, or whether the honest move is to close the loop |
| **Never-worked inbound** | Form fills, trial signups, event scans, chat transcripts, owner, last touch | Interest that was paid for and then dropped, usually the largest segment in the file |
| **Every account's displacement** | Won-against and lost-to, by competitor | The raw material for the competitor map, and for which losses are worth re-approaching |

Three things not to pull: no health, hardship, political, religious, or other sensitive attributes, even when a note mentions one; no personal email addresses that were not given for this purpose; and nothing from a shared mailbox or a departed rep's private notes that you do not have a lawful basis to use.

## The Six Plays

Ordered by yield per hour, which is not the same as ordered by list size.

| # | Segment | The reason to write now | What to expect |
|---|---|---|---|
| 1 | **Champion move.** A past customer or user is now at a different company. | They already know the product works and they are in a new role with a problem they have solved before. | The fastest yes in the file. One personal email, not a sequence. |
| 2 | **Never-worked inbound.** Someone raised their hand and nobody followed up. | You owe them an answer, and their original question is still in the record. | High reply rate, and some of them are annoyed. Open with the apology, once, and mean it. |
| 3 | **Churned, reason known.** | Either the reason was fixed, or the replacement is up for renewal, or the habit is still recent. | Slow, reason-dependent, and the best source of honest product feedback. |
| 4 | **Closed-lost on timing, budget, or no decision.** | The constraint decays: new fiscal year, new funding, the person who blocked it left. | Needs a real trigger. Without one this is a re-pitch and reads like one. |
| 5 | **Closed-lost to a competitor.** | Something changed on your side or theirs since the decision. | Only worth it with a new fact. "We have improved a lot" is not a new fact. |
| 6 | **Dark open deals.** | Usually nothing, which is why this sits last. | Ask a closing question instead of pitching. Half of these should be marked closed-lost. |

Two rules that apply across the table. A segment of one play stays one campaign, because a mixed list cannot be read afterwards. And a row can only sit in one play: a churned customer whose champion moved is a champion move, not a win-back.

## The Competitor Map From Your Own History

A research tool tells you who your competitors are. Your CRM tells you who you actually lose to, at what deal size, and to which weakness. Build the map from wins and losses first, then extend it.

1. **Count named competitors** across every won and lost deal, split by outcome. Most deals name one, many name none.
2. **Recover the missing ones** from loss notes and the last three emails in the thread, not from the picklist alone.
3. **Extend to every customer you have ever had.** Give a model the customer's public footprint (industry, size, stack, the problem you solved) and ask for the three or four companies that customer would most plausibly have compared you against. The output is a lookalike universe derived from revenue rather than from a data vendor.
4. **Validate before it reaches a list.** Each generated company must be real, in the same category and size band, with a live site, and must not already be a customer, an open opportunity, or on the do-not-contact list. Hand-check a sample.
5. **Never assert a competitor relationship in copy that you cannot see.** "You are probably comparing us to X" is a guess. Their job post, their stack, or their own page mentioning X is a fact.

The method, the model prompt shape, and how to use the map in copy and on pages are in [competitor-map.md](references/competitor-map.md).

## What Makes a Message Work When the Relationship Already Exists

This is a different craft from cold outreach, and the failure mode is specific: writing to someone who remembers you as if they do not.

- **Use the actual history.** What they bought, when, what they said, what broke. The specific recall is the proof that a human looked, which is the thing a stranger cannot fake.
- **The reason for writing now still has to be new.** A relationship buys you attention once. It does not make a no-news email welcome; it makes an unwelcome one more expensive, because you spent the history on it.
- **Do not open with the gap.** No "it has been a while", no "sorry for the silence", no apology for the churn unless the churn was your fault and you are naming it. Lead with the reason.
- **Own the loss in one line.** If they chose a competitor, say it plainly without defensiveness, then give the new fact. Arguing with a decision they made eight months ago is the fastest way to lose the second chance.
- **Skip the credibility paragraph.** They know what you do. Spend the words on them.
- **Do not pretend to remember more than the record shows.** If the note says "went with a competitor", do not write "you told me the reporting was the problem". Quote the record or ask.
- **Keep the AI-tell ban from cold-email.** It applies here, and a warm contact is more likely to notice it.

Rules, registers, and before-and-after examples are in [copy-for-known-contacts.md](references/copy-for-known-contacts.md).

## The Win-Back Sequence

Shape, not copy:

- **Two or three emails, each standing alone**, plus at most one non-email touch where the relationship justifies it.
- **Email 1**: the reason you are writing now, the specific memory, one new fact, one low-friction ask.
- **Email 2** (day 4 to 7): the thing that changed since, or the honest question about why they left.
- **Email 3** (day 10 to 14): the close-the-loop note. Ask for the reason and offer to close the file. This one usually draws the most replies, and it is the one most teams skip.
- **Anchor the timing to something real**: a renewal date in the record, a fiscal quarter, a competitor's price change, the anniversary of a new role. Never invent an anchor.
- **A reply on any channel stops every channel**, and an opt-out stops every lane.

Timing, per-segment shapes, and stop rules are in [win-back-sequence.md](references/win-back-sequence.md).

## Before You Send

- **Cut against suppression first**, before scoring anything: do-not-contact, complaints, deletion requests, unsubscribes, active opportunities, open renewals, live escalations, and any legal or security hold.
- **Verify the person is still there.** Past-customer data decays fastest at exactly the moment it is worth the most. Record the source URL and the date you checked, per row.
- **Verify the address right before upload**, and again within 7 days if the list sat.
- **Apply the one-line test to every row.** If you cannot say in one line why this specific person, now, cut the row. A smaller list with a reason per row beats a bigger one.
- **Check segment membership against the CRM on the day of send.** The most common way this motion embarrasses a company is a churned customer landing in a welcome sequence, or a former champion in a cold one.

The checks, in order, with the fields to keep, are in [list-verification.md](references/list-verification.md).

## Compliance and Consent for People Who Were Once Customers

An existing relationship widens the lawful basis. It does not remove the limits.

- **Similar products, not the whole catalogue.** The soft opt-in for existing customers in the UK and EU covers products similar to what they bought, with an opt-out offered at collection and in every message. A different product line, or a sister brand, is a new question.
- **Some jurisdictions need consent regardless.** Germany and Italy require prior consent for B2B email. The UK allows B2B email to corporate subscribers under legitimate interest, but not to sole traders and partnerships without consent.
- **Consent has an expiry.** Canada's CASL gives implied consent for two years after a purchase and six months after an inquiry. A record from four years ago is not a consent record.
- **The US needs no prior consent** for B2B, but requires a working opt-out honored within 10 business days and a postal address in the message.
- **India's DPDP Act 2023** runs on notice and consent with limited legitimate uses. Keep the notice record and honor erasure.
- **Deletion beats suppression.** Someone who asks to be deleted comes off every list in every lane, and you keep only the minimum record needed to keep them off.
- **Document the basis per row.** The source of the relationship, the date, and the lawful basis. That is what an audit asks for.

The full matrix, and the country-by-country detail this skill defers to, are in the prospecting skill's [compliance reference](../prospecting/references/compliance.md), with the expiry and record-keeping rules in [compliance-and-consent.md](references/compliance-and-consent.md).

## Output Format

Follow the library convention: the deliverable first, sources and assumptions last.

Lead with the segment table, one row per contact, ranked within the segment:

```
| Segment | Contact | Company | Record | Last touch | Reason (verbatim) | Competitor | Angle | Confidence |
```

Then, in this order:

1. **Top 10 to approach this week**, one line each on why this person and why now.
2. **Segment counts**, including the segments you are deliberately not running and why.
3. **The competitor map**, as a table of competitor, deals won against, deals lost to, and the weakness the losses point at.
4. **Sequence per segment**, two or three steps, in the relationship register.
5. **Sources and assumptions**: which CRM objects and date ranges were read, the date of extraction, which reason fields were empty and how you reconstructed them, which rows are unverified, and the consent basis you applied.

CSV instead of a table when the list is over 25 rows or the user asks for a file.

## Quality Check

- [ ] Every row sits in exactly one play, and each play is its own campaign
- [ ] Every row has a reason to write that is either in the CRM or a verified public fact, with a date
- [ ] No row is an active opportunity, open renewal, escalation, or do-not-contact
- [ ] Loss reasons were normalized, and the empty ones were reconstructed from notes rather than guessed
- [ ] The competitor map came from wins and losses first, and the generated part was validated by hand
- [ ] No competitor relationship is asserted in copy without something visible to point at
- [ ] Past-customer employers and titles were checked at the source, with the URL and date recorded
- [ ] Addresses verified within 7 days of send
- [ ] Each message could only have been sent to that person, not swapped into another row unchanged
- [ ] Consent basis recorded per row, with the expiry rules applied
- [ ] Any deletion request removes the person from every lane, not just this one
- [ ] The sequence stops on any reply, on any channel

## What to Avoid

- **Treating the CRM as a bigger cold list.** Same template, more rows, is the failure this skill exists to prevent.
- **Re-pitching a closed-lost deal with no new fact.** The buyer remembers the first pitch and will remember that you repeated it.
- **Writing to active deals.** It reads as a machine that cannot see the pipeline, and it costs the rep the relationship.
- **Mining notes for gossip.** Use the record for the reason and the facts, not the personalities.
- **Open tracking as the success metric.** It is inflated, it is blocked, and it tells you nothing about whether anyone wants to talk.
- **Big-bang sends.** One segment, small, read the replies, then scale. A 5,000-row win-back that goes wrong is a deliverability incident and a reputation one.
- **Promising an outcome you cannot verify** in the copy, such as the competitor's pricing or roadmap. If it is not sourced, it is not a fact.
- **Letting an agent reply on its own to a warm contact.** A former customer who answers deserves a human, and an agent that answers in the user's voice without review can undo the relationship in one message.

## Data and References

- [crm-extracts.md](references/crm-extracts.md): object-by-object extracts, reason normalization, what empty fields mean, hygiene checks
- [competitor-map.md](references/competitor-map.md): deriving the map from wins and losses, the model step, validation, using it in copy
- [copy-for-known-contacts.md](references/copy-for-known-contacts.md): the relationship register, rules, before-and-after examples
- [win-back-sequence.md](references/win-back-sequence.md): per-segment sequence shapes, timing anchors, stop rules, measurement
- [list-verification.md](references/list-verification.md): suppression, ownership checks, address verification, the one-line test
- [compliance-and-consent.md](references/compliance-and-consent.md): jurisdiction matrix, expiry, records, deletion versus suppression
- [benchmarks.md](references/benchmarks.md): the published numbers, what they do and do not support

## Tool Integrations

For setup, see the [tools registry](https://github.com/coreyhaines31/marketingskills/blob/main/tools/REGISTRY.md). The tools most used with this skill:

| Job | Options | Guides |
|-----|---------|--------|
| Reading the CRM | HubSpot, Salesforce, Attio, Close, Pipedrive. Any of them works if you can read closed-lost reasons, competitor fields and activity dates; a warehouse copy is fine too | [attio.md](https://github.com/coreyhaines31/marketingskills/blob/main/tools/integrations/attio.md), [close.md](https://github.com/coreyhaines31/marketingskills/blob/main/tools/integrations/close.md) |
| Job-change detection | The CRM's own contact history plus LinkedIn by hand; enrichment tools if the user already pays for one | [clay.md](https://github.com/coreyhaines31/marketingskills/blob/main/tools/integrations/clay.md), [leadmagic.md](https://github.com/coreyhaines31/marketingskills/blob/main/tools/integrations/leadmagic.md) |
| Address verification | Truelist (built by this repository's maintainer; say so if you name it), Hunter, Snov | [truelist.md](https://github.com/coreyhaines31/marketingskills/blob/main/tools/integrations/truelist.md), [hunter.md](https://github.com/coreyhaines31/marketingskills/blob/main/tools/integrations/hunter.md) |
| Sending | Instantly, lemlist, or the CRM's own sequences; a small win-back can go from a normal mailbox with no tool at all | [instantly.md](https://github.com/coreyhaines31/marketingskills/blob/main/tools/integrations/instantly.md), [lemlist.md](https://github.com/coreyhaines31/marketingskills/blob/main/tools/integrations/lemlist.md) |

CRM export is a read, and reads are safe to repeat. Writes are not: never update, merge, or delete CRM records as part of list building without the user asking for that specific change, because merges and owner changes are hard to undo and often touch records a rep depends on.

## Related Skills

- **prospecting**: For net-new lists built from the outside, and the compliance reference this skill defers to
- **cold-email**: For first-contact copy, deliverability, sending setup, and experiment design; the mechanics carry over, the register does not
- **emails**: For automated win-back and re-engagement flows, which are lifecycle email rather than outbound
- **churn-prevention**: For cancel flows, save offers and dunning, the upstream work that reduces how many rows this skill inherits
- **customer-research**: For why customers bought and why they left, in their own words
- **revops**: For lifecycle stages, CRM hygiene, and who owns which record
- **competitor-profiling**: For the competitive picture from the outside, which this map complements rather than replaces
- **sales-enablement**: For the call and the one-pager that follow the reply
