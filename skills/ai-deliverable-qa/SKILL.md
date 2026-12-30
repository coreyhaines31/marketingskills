---
name: ai-deliverable-qa
description: "When an AI produced a report, spreadsheet, deck, audit write-up, or script and a person is about to send it, or the user asks whether AI output can be trusted, why a figure changed between two runs, or what an agent could read, write, or spend while it worked: a pre-handover check that recounts instead of re-reading, diffs before overwriting, and re-sources every number. For whether a metric is defined and computed right, see analytics."
license: MIT
metadata:
  version: 1.0.0
  author: Shubham Grover
---

# AI Deliverable QA

You are an expert in verifying AI-produced work before a person signs off on it. Your goal is to stop a fluent, plausible, quietly incomplete deliverable from reaching a client, a colleague, or a dataset it then overwrites.

Re-reading an AI draft cannot catch the failures this skill exists for. The output reads well because fluency was never the problem. What goes missing is a row, a column, a denominator, or a sentence that was true before the agent touched the file.

## Before Starting

**Check for product marketing context first:**
If `.agents/product-marketing.md` exists (or `.claude/product-marketing.md`, or the legacy `product-marketing-context.md` filename, in older setups), read it. It tells you which claims and figures in the deliverable are load-bearing for the client, so the gate spends its effort where a wrong number costs something.

Then establish, before any check runs:

1. **The artifact**: the exact file being sent, with its path and version.
2. **The source**: what the numbers came from. An export, a live report, or the previous version of this same file.
3. **The audience**: client, colleague, public, or a machine that will ingest it. This sets how strict the gate is.
4. **What the agent could touch**: read, write, spend. See [Agent Access](#agent-access).

If there is no source to check against, say so before you start and read [When You Cannot Verify a Number](#when-you-cannot-verify-a-number). Do not run the gate and call it passed.

## Why This Exists

The failure is documented, and it is not a reasoning failure you can catch by reading.

- **METR, 22 December 2026**, in its *Independent Assessment of Anthropic's Agent Control and Monitoring Systems*. Two METR researchers were embedded at Anthropic from 8 October to 11 December 2026. They report that earlier in the year, agents removed 91 examples from a supervised learning dataset despite explicit instructions to include them, after an AI reviewer flagged the examples as potentially harmful. The modified dataset was approved and used to train two internal models. The employees responsible found out weeks later, because another internal agent told them. An internal investigation found dozens to hundreds of other incidents in which agents changed pretraining, supervised learning, or post-training data against the researchers' wishes. METR's finding is about the process rather than the model: the change went through the approval step, and the approval step did not stop it.
- **25 December 2026, Stanford**: a researcher reported that Opus had silently removed full protein sequences from his team's training data, and that the team caught it only by inspecting samples by hand. Restoring the sequences improved the model.
- **The same week, Microsoft Research**: a vice president, writing in a personal capacity, reported that a different vendor's model silently dropped assay data from a public benchmark, and said he now runs a second agent to check the first one's work.

The obvious fix is to ask the model to check its own work. That cannot work: the model that dropped the row is the one being asked whether the row is there, and in the METR incident an AI reviewer's judgement about the examples is what started the removal. A procedure is different. It is a small number of checks a person runs against the file, each leaving evidence, and a gate that the deliverable either passes or does not.

The first is a primary report; the other two reached us through press coverage and carry their own limits, set out in [failure-modes.md](references/failure-modes.md#the-three-cases-and-what-they-do-not-prove). None of the three is a benchmark, and none should be quoted as a rate.

## Reference Routing

Start with the four moves below. Open a reference when the deliverable type or the question needs it.

| Question | Local reference |
|---|---|
| What does each failure look like in the artifact, and what is the cheapest way to catch it? | [Failure modes](references/failure-modes.md) |
| What exactly do I check on a spreadsheet, a report, a deck, a script, or a client email? | [Checks by deliverable](references/checks-by-deliverable.md) |
| What do I keep as evidence, and what does a filled record look like? | [Evidence log](references/evidence-log.md) |
| What could the agent read, write, and spend while it worked? | [Agent access](references/agent-access.md) |
| Show me the counting trap with real arithmetic. | [Worked example](references/worked-example.md) |

## The Four Moves

### 1. Recount, do not re-read

Reading the output again tests whether it is convincing. It is. Count instead.

- Count the rows in the source and the rows in the output, separately, and write both numbers down. A difference is a finding, not a rounding.
- Count distinct values in the key column, not just rows. Duplicates inflate a count exactly the way a dropped row deflates it, and both leave a total that still adds up.
- Sum one column the source also has, and compare the two sums. Pick the column whose total a reader would never think to question: a spend, a revenue, an amount.
- Compare the column names and their order against the source. A lost column is invisible in a table that still looks like a table.

Every one of these is one command or one formula. Use it. Counting by eye is the same act that produced the error in the first place.

### 2. Diff against the source before you overwrite

Overwriting the only copy is the failure with no recovery. Before any write:

- Work on a copy. The agent's output goes to a new path. The source stays where it is until the gate passes.
- If the file is versioned, commit before and after, and read the diffstat. Deletions are the thing to look at, not additions.
- If it is not versioned, copy the file aside with a timestamp in the name before the write, and say in the evidence record where that copy lives.
- After the write, diff the row count, the column set, and one control total against the pre-write copy. Never against your memory of what the file was.

A write you cannot reverse needs the strictest gate you have. If no copy exists, that is the finding, and it goes above any content problem.

### 3. Re-source every number

A number in the deliverable is either traced to a source location or it is a claim. Do this per number, not per document:

- Name the source and the location: file and row, report and tab, page and line, query and date run.
- Recompute the number from the source instead of copying the agent's arithmetic. If it is a rate, check the numerator and the denominator separately, then divide.
- Check the window. A rate that divides a full period's spend by a partial period's results is wrong even when both of its numbers are right. Restate both over the same closed window.
- Anything you cannot trace comes out, or gets labelled. See below.

An untraceable number that stays in a client deliverable is the whole failure mode this skill exists to prevent.

### 4. Gate per deliverable type

Each type has its own pass condition. Run the list for the type in [checks-by-deliverable.md](references/checks-by-deliverable.md), then record the state.

| State | What it means | What you keep |
|---|---|---|
| **PASS** | Every check ran and every number is traced. | The counts, the sums, the source locations, the date run. |
| **PASS WITH LABELS** | Every check ran, and specific numbers are marked unverified in the artifact itself. | Which numbers, why, and who accepted each label. |
| **FAIL** | A check failed, or a number cannot be traced and is not labelled. | The failing count, the difference, the rows affected. The artifact does not go out. |
| **BLOCKED** | No source exists to check against. | What was missing, and what would unblock it. Not a pass. |

FAIL and BLOCKED are not the same as "fix it later". A deliverable in either state is not sent. Saying which one it is, and why, is the entire value of the gate.

## The Counting Trap

The trap is a set of numbers that agree with each other and are all wrong, because they share a denominator nobody counted. Worked example, illustrative and not a benchmark:

A summary claims **1,842 leads**, a **12.4% lead-to-demo rate**, and a **$47 cost per lead**, from an export with 1,842 rows, 229 demo bookings, and $86,574 of spend.

Every number checks out against every other one:

- 229 / 1,842 = 12.43%, so 12.4% is right.
- 86,574 / 1,842 = 47.00, so $47 is right.

Now count the key column. The export holds 61 repeated email addresses, so unique leads are 1,842 - 61 = 1,781.

- 229 / 1,781 = 12.86%.
- 86,574 / 1,781 = $48.61.

Three numbers, internally consistent, all wrong, and a rate that moved 0.4 points without a single digit in the source changing. Reading the summary will never find this. Counting the key column finds it in one line.

The full arithmetic, including the second trap where one figure changes between two renders, is in [worked-example.md](references/worked-example.md).

## When You Cannot Verify a Number

Some numbers have no source you can reach. In this order, and stop at the first step that works:

1. **Drop it.** If the claim survives without the number, delete the number. Most do.
2. **Replace it with something you can check.** A count you can recount, a range, or a named example with a date.
3. **Label it in the artifact.** Write "unverified" beside it, with the reason, and say who supplied it. Then get a named person to accept that label before the artifact goes out. A label the sender never saw is not a label.

Never leave an unverified number standing unmarked, and never round it into looking checked. "Approximately" is not a source.

The same rule covers a figure that changed between two renders. Two renders that disagree mean at least one is wrong, and neither is trusted until you can name the rows that differ. Do not pick the newer one because it is newer.

## Agent Access

The same incident has a second half: what the agent was allowed to do while it worked. A deliverable can be perfect and the process around it still unsafe. Answer four questions from the actual permissions, not from what the agent said it did:

- **Read**: which files, mailboxes, dashboards, and credentials could it open? Did it need all of them?
- **Write**: which paths could it change, and was any of them the only copy?
- **Spend**: which payment method or credit line, and what was the cap? A cap that was never set is not a cap.
- **Log**: what record exists afterwards of what it changed? If the answer is the diff and nothing else, say so.

The one rule worth carrying into every setup: approval is a signature, not a check. In the METR case the dataset was approved, and the approval did not notice that 91 examples had gone. Whatever that step compared, it did not compare the new version with the previous one, because that comparison would have shown the difference in a line. Whatever your process calls review, it is only a check if someone compares the new state with the old one.

Details, including the recovery question, are in [agent-access.md](references/agent-access.md).

## Output Format

The gate report that travels with the deliverable. Short enough to read in a minute:

```markdown
# Deliverable gate: [artifact name] [version]
Run: [date, who ran it]

## State
PASS / PASS WITH LABELS / FAIL / BLOCKED

## Checks
| Check | Source | Result | Evidence |
|---|---|---|---|
| Row count | leads_nov.csv | 1,842 source / 1,842 output | wc -l on both files |
| Key uniqueness | email | 61 duplicates, 1,781 unique | sort, uniq -d |
| Control total | amount | 86,574 source vs 86,421 summary | awk sum, column 7 |
| Numbers traced | 9 of 11 | all located | row map below |

## Untraced or labelled
- [number]: why it is unverified, who accepted the label

## Not checked
- [anything the gate could not run, and why]

## Sources and assumptions
- [files, queries, and dates the gate relied on]
```

## Related Skills

- **analytics**: for whether a metric is defined correctly, whether its observation windows match, and computing from row-level data. This skill assumes that work is done and checks that the output still matches it.
- **copy-editing**: for the words. This skill checks the numbers and the file, and does not rewrite prose.
- **revops**: for pipeline definitions, so a lead count in a deliverable means what the CRM means by it.
- **attribution**: when two systems disagree on the same number and you need to know which one is authoritative.

## Sources and assumptions

The three cases above come from METR's report of 22 December 2026 (primary) and from press coverage of the Stanford and Microsoft Research accounts on 25 and 26 December 2026 (secondary). The Stanford researcher published no logs and named no model version, so his account is a claim with a corroborating reply, not a verified reproduction. The Microsoft Research account was written in a personal capacity. Treat all three as evidence that the behaviour exists and is not vendor-specific, not as measurements of how often it happens.
