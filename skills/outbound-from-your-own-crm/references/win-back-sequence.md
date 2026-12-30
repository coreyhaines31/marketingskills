# Win-Back Sequences

Shape, timing, and stop rules. Copy examples are in [copy-for-known-contacts.md](copy-for-known-contacts.md). Automated lifecycle win-back flows belong to the **emails** skill; this is outbound from a person to a person.

## Before the sequence

Three checks, all before the first email:

1. **Is there a reason now?** A date, a change, a fix, a renewal. If the only reason is that the list exists, do not run it.
2. **Is the person still there?** Verified this week, with a source and a date.
3. **Is the row clean?** Not in an active deal, not a complaint, not a deletion request, not a customer of another lane.

## The default shape

| Step | Day | What it carries | Length |
|---|---|---|---|
| 1 | 0 | The reason now, the specific memory, one new fact, one small ask | 50 to 90 words |
| 2 | 4 to 7 | The thing that changed since, or the honest question about why they left | 30 to 60 words |
| 3 | 10 to 14 | Close the loop. Ask for the reason, offer to stop | 25 to 50 words |

Rules that hold across all three:

- Each email stands alone. They may have read only the third.
- Same thread, so the history stays in one place.
- No step repeats a fact from an earlier step. If there is nothing new for step 2, cut step 2 and send two emails.
- The third email is not a breakup threat. It is a real offer to close the file, and you honor it.

## Per segment

**Churned, reason known and fixed.** Three steps. Step 1 names the reason and the fix. Step 2 asks whether that was the whole reason. Step 3 offers to close the file. The best anchor is the replacement's renewal date, if the record has it.

**Churned, reason unknown.** Two steps. Step 1 says plainly that you never got a straight answer and asks. Step 2 offers the one thing that might be useful regardless, such as the checklist or the benchmark, with no ask attached. This is the highest-information sequence in the file and the one most teams never send.

**Closed-lost on timing or budget.** Two steps, timed to the anchor: the new fiscal year, the funding round in the news, the role change. Step 1 references the original constraint as a fact, not as an accusation ("you said the budget was frozen until April"). Step 2 is a one-line nudge at the anchor, not before it.

**Closed-lost to a competitor.** One or two steps, and only with a new fact. If you have nothing new, skip the segment entirely rather than send a warm-sounding re-pitch. The strongest new facts are a competitor price change, a packaging change, an outage, an acquisition, or a feature you shipped that was the stated gap.

**Champion move.** One email. Not a sequence. It is a personal note that happens to be commercial, and following it up turns it into a campaign. If there is no reply, one follow-up after two weeks at most, and then leave it.

**Dark deal.** One email that closes the loop, then mark the record closed-lost with the reason you now have. The reply is often the reason, which is worth more than the deal.

**Never-worked inbound.** One email, with the apology first and the answer second. Two steps only if the original question is genuinely still open.

## Timing anchors

Use one, and only one you can point at:

- A renewal or contract end date in the record.
- A fiscal period change.
- A change on your side: a fix, a release, a price move, a new plan.
- A change on theirs: funding, a hire in the relevant role, an acquisition, a public launch.
- The anniversary of the original decision, used sparingly because it is the weakest.

Never invent an anchor. "I noticed you might be evaluating" when nothing shows evaluation is the tell of a sequence running on a schedule rather than on a fact.

## Stop rules

- **Any reply stops the sequence**, on any channel, including a reply that says "not now".
- **An opt-out or unsubscribe stops every lane**, not just this one.
- **A "not now" gets one dated follow-up** at the date they gave, and nothing else.
- **A booking or an open opportunity hands the record to the rep**, and the sequence ends.
- **A bounce removes the address** and the row goes to verification, not to the next step.
- **A complaint ends the motion for that account** and goes to a human the same day.

## Sending

- One segment at a time, 50 to 150 records for a first wave. Read the replies before the second wave.
- A win-back to a few hundred former customers can go from a normal mailbox with no sending tool. The volume does not justify a new domain, and the relationship is the deliverability asset.
- If the volume is large enough to need a tool, the cold-email skill's sending setup still applies: secondary domain, SPF, DKIM, DMARC, warmup, and no open tracking.
- Send from the person whose name was on the original relationship where possible, and say so if it is not. A former customer replying to a stranger is a worse start than a stranger cold emailing.
- Time of day matters less than day of week for this motion. Tuesday to Thursday, morning in their timezone, is the boring default.

## Measurement

- **Replies, by type**: interested, reason given, not now, wrong person, opt-out. The "reason given" count is the real prize, because it improves the product and the next wave.
- **Meetings or reopenings**, which are the only outcome that counts commercially.
- **Do not read opens.** They are inflated by image prefetching and mail privacy protection. If the tool reports them, report them as a footnote at most.
- **Report the base**, not just the rate: 3 replies from 60 contacts is a different fact from 30 from 600.
- **Write "inconclusive"** rather than declaring a winner on two replies. With rates this low, most single-segment results cannot separate variants, which is exactly what the cold-email skill's sample-size math says about small campaigns.
- **One shared ledger**, one row per segment per wave, so the next person can see what was tried.

## When to stop the whole motion

- Reply rate near zero across two segments and a month. The list is the problem, not the copy.
- Complaints. One complaint is a data issue; three is a policy problem and the motion stops until it is understood.
- The reason fields turn out to be too empty to segment on. Fix the CRM first; mining it now produces guesses.
- The user cannot name who owns the accounts. Outbound to a rep's pipeline without the rep agreeing will cost more than it earns.
