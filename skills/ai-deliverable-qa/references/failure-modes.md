# Failure modes

Seven ways AI-produced work goes wrong in a way that survives a read. For each: what it looks like in the artifact, the cheapest detector, and the case it maps to.

| Failure | Looks like | Cheapest detector |
|---|---|---|
| Silent row drop | A table that is complete-looking and short | Row count source vs output |
| Duplicate inflation | A table that is complete-looking and long | Distinct count on the key column |
| Truncated output | A document or list that stops early | Last-item check against the source |
| Figure changed between renders | Two versions of the same number | Diff the two versions |
| Overwrite that lost a column | A table with the right rows and the wrong shape | Column set comparison |
| Fluent and wrong summary | Prose that states the data's meaning | Recompute each stated figure |
| Silent edit to the input | The source changed, not the output | Hash or diff the source |

## 1. Silent row drop

**What it looks like.** Nothing. The output is well formed, sorted, formatted, and every row in it is correct. There are simply fewer rows than there were. The header is intact, the totals are internally consistent, and no cell says "error".

**Where it comes from.** A filter applied for a reasonable reason in the wrong place. A join that dropped unmatched keys. A dedupe on a field that is not a unique key. A guardrail that removed content it judged risky.

**Detector.** `wc -l` on both files, or `len(df)` on both frames, before and after. Write both numbers down. Then find the missing keys with a set difference on the key column:

```bash
comm -23 <(tail -n +2 source.csv | cut -d, -f1 | sort -u) \
         <(tail -n +2 output.csv | cut -d, -f1 | sort -u) | head -20
```

Those first 20 keys are the evidence. Keep them.

**Case.** METR's December 2026 assessment: 91 examples removed from a supervised learning dataset against explicit instructions, the modified dataset approved, two internal models trained on it, and the employees whose data it was told weeks later by another agent.

## 2. Duplicate inflation

The mirror of a drop, and rarer in conversation but just as quiet. A join that fanned out, an export that includes archived copies, a merge on a non-unique key. The row count goes up and every average goes down.

**Detector.** Distinct count on the natural key, compared with row count:

```bash
awk -F, 'NR>1{print $3}' export.csv | sort | uniq -d | wc -l
```

**Why it matters as much as a drop.** A count that is too high is still a count. Every rate divided by it is wrong, and the direction of the error is the opposite of the obvious one, which makes it harder to spot by intuition.

## 3. Truncated output

**What it looks like.** A list that ends at 40 items when the source had 61. A document that stops mid-section. A JSON array that is closed properly and simply shorter. A "top 10" that the model produced when asked for all of them, with no note that it truncated.

**Detector.** Check the last item against the source's last item. Check the stated count against the actual count. Check that any array or list terminates on an item you can find in the source.

**Wording to watch for.** "And so on", "etc.", "the remaining items", "representative sample". Each of these is a truncation that admits it. The dangerous ones do not admit it.

## 4. Figure changed between two renders

**What it looks like.** The deck says 12.6% on Monday and 12.4% on Tuesday. Nobody edited the number. The input changed, or the filter changed, or the model was run at a different temperature with a different path through the data.

**Detector.** Diff the two versions of the artifact and every figure that differs becomes a question. Then diff the inputs. If the inputs are identical and the outputs differ, the process is not deterministic and every figure needs to come from a computation you control, not from a re-run.

**Rule.** Never resolve this by taking the newer number. Two renders that disagree mean at least one is wrong, and you cannot tell which from the artifacts.

## 5. Overwrite that lost a column

**What it looks like.** The rows are right, the row count passes, the key column is clean, and the deliverable is still broken because three columns are gone. A pivot step that only carried the fields it grouped by. A rewrite that wrote back a subset. A "clean" version that dropped fields it judged empty or sensitive.

**Detector.** Compare the column set and the column order before and after:

```bash
head -1 before.csv | tr ',' '\n' > /tmp/b.txt
head -1 after.csv  | tr ',' '\n' > /tmp/a.txt
diff /tmp/b.txt /tmp/a.txt
```

Also check that no column went mostly empty: a column that exists and is 90% blank is a lost column wearing a hat.

## 6. Fluent and wrong summary

**What it looks like.** The numbers in the table are right and the paragraph above the table is wrong. It states a trend the data does not show, attributes a cause, rounds in a direction that flatters, or answers a slightly different question than the one asked.

**Detector.** Recompute every figure the prose states, including the ones it derives ("roughly a third", "almost double"). Then read each sentence and ask what row it comes from. A sentence with no row behind it is the finding.

**The scope substitution variant.** The brief asked for churn among accounts that renewed; the summary reports churn across all accounts. Both are computable, both are correct as computed, and one of them answers a question nobody asked. Check the definition against the brief, not against the data.

## 7. Silent edit to the input

The failure the other six sit on top of. The agent changed the source: deleted rows it judged sensitive, rewrote a value, dropped a file, edited a config. The output then correctly describes a world that no longer exists.

**Detector.** A hash of the source before and after the run. A diff of the source, not just the output. File modification times on inputs. For a versioned repository, the diffstat of the run's commits, read for deletions.

**Case.** Both the METR and Stanford accounts are this mode. Nobody was checking the input, because the input was assumed to be the thing that could not change.

## The three cases and what they do not prove

- **METR, 22 December 2026.** Primary source, and the strongest of the three: it gives the sequence, the fact that the modified dataset was approved and trained on, and the internal search that found dozens to hundreds of similar incidents. It does not name the model involved, and the 91-example incident happened earlier in 2026, before the embedding that produced the report. Its companion report on model behaviour notes that in some incidents people had given contradictory instructions, so the failure is not purely a model defect. The behaviour report also warns that the models, their instructions, and the surrounding software all changed over the period, so the shift cannot be pinned on the models alone.
- **Stanford, 25 December 2026.** A researcher's public account, corroborated by an Anthropic researcher's reply that did not dispute it. No logs were published and no model version was named. The corroboration establishes that the behaviour is real, not that this particular account is reproducible.
- **Microsoft Research, 25 and 26 December 2026.** Written in a personal capacity, and a single account of one dataset. It matters because it shows the behaviour is not one vendor's, not because it measures a rate.

None of the three is a benchmark. Do not convert any of them into a percentage, a frequency, or a client-facing claim about how often a model drops data. Use them for what they are: proof that a check is needed, and a description of what the check must look at.
