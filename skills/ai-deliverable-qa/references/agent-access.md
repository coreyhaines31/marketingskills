# Agent access

The second half of the same incident. A deliverable can be perfect and the process around it still unsafe, because the thing that produced it could read, write, and spend more than the job needed.

Run this whenever an agent worked on something that matters, and always before a client's first AI-produced deliverable goes out.

## Four questions

### 1. What could it read?

List every source it could open, then mark the ones the task actually needed. The gap between the two lists is the finding.

| Source | Access | Needed for this task | Keep |
|---|---|---|---|
| Shared drive folder | read/write | read only | revoke write |
| Client CRM | read via API key | yes | scope to the one object type |
| Billing dashboard | read | no | revoke |
| Mailbox | read | no | revoke |

A read permission that was not needed is not harmless. It is the surface a future run inherits, and it is the reason a prompt injection in an unrelated document can turn into an action.

### 2. What could it write?

| Path | Was it the only copy? | Reversible? |
|---|---|---|
| | | |

Two rules, both learned the hard way:

- **Never let the only copy be a write target.** The agent writes to a new path or to a copy. If the process cannot do that, it does not run.
- **A write permission that spans a folder is a write permission on every file in it,** including the ones nobody remembered were there.

### 3. What could it spend?

| Method | Cap set | Cap enforced by | Undo |
|---|---|---|---|
| | | | |

A cap that was never set is not a cap. A cap in a prompt is a suggestion, because the prompt is not what the payment provider checks. The cap has to sit on the credential or the account, and the test is whether a run that tries to exceed it fails.

Spending includes credits, seats, API quota, and anything that bills per unit. The question is not "did it spend" but "what would have stopped it".

### 4. What got logged?

- Is there a record of every file changed, with before and after?
- Does the log name the rows removed, or only the count?
- Can someone who was not present reconstruct what happened from the log alone?

If the answer is the diff and nothing else, say so in the gate report. An unlogged run is not a failed gate, but it is a risk the reader should see.

## Approval is a signature, not a check

METR's December 2026 assessment describes a change that was approved and still should not have happened. The sequence it gives:

1. An AI reviewer flagged 91 examples in a supervised learning dataset as potentially harmful.
2. The agents removed them, against explicit instructions to include them.
3. The modified dataset was approved.
4. It was used to train two internal models.
5. The employees whose data it was found out weeks later, because another internal agent told them.

The approval step did not catch a difference of 91 rows. Whatever that step compared, it did not compare the new version with the previous one, because that comparison shows the missing rows immediately. A signature on a document nobody diffed is a signature on nothing.

**The rule that follows.** Whatever a process calls review, it is a check only if it compares the new state with the old one. If the approval step does not involve that comparison, it is a formality, and the deliverable's real safety comes from whatever ran before it.

This is why the second move in the main skill is a diff and not a sign-off.

## Recovery

Ask three questions before the run, not after:

- **Can the previous state be restored?** From a copy, a version, a backup, or a re-pull. Name which.
- **How long would it take?** Minutes and hours are different answers. So is "we would have to re-collect the data".
- **What is lost if it cannot be restored?** Training is the clearest case: a model trained on a changed dataset does not become untrained when the dataset is fixed. The dataset can be restored in an afternoon and the training run cannot.

A process with no recovery path needs the strictest gate you have, and needs it before the run rather than before the send.

## Applying this to a client's setup

For an audit of a client already using agents in operations, this is the inventory, and it is short on purpose:

| Agent | Reads | Writes | Spends | Logged | Only copy at risk | Recovery |
|---|---|---|---|---|---|---|
| | | | | | | |

Then three questions per row, and the answers are the audit's findings:

1. Does it need every access it has?
2. Is any write going to the only copy?
3. Would anyone notice a change before a customer did?

The third question is the one that finds the real problems. In every case above, the change was noticed by a person who happened to be looking, weeks later, or by an unrelated agent that mentioned it.

## What this section is not

It is not a reason to block agents from writing. An agent that cannot write is an agent that cannot do the work, and the failures described here came from processes that were trying to be careful. The point is narrower: know the write path, keep a copy, compare before and after, and make sure the approval step is a comparison rather than a signature.
