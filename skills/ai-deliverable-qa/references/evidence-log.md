# Evidence log

A gate is only worth what it can prove later. The log is the proof: what was checked, what the check returned, and what was not checked.

## Rules

- **Evidence is an output, not a memory.** Paste the command and its result, or the two numbers side by side. "Checked" is not evidence.
- **Record the failures too**, especially ones you fixed. A log that shows only passes cannot be audited, and the reader cannot tell whether the check ran.
- **Record what you did not check.** This is the line that makes the rest trustworthy.
- **One log per deliverable**, stored with the deliverable, not in a separate folder nobody opens.
- **Keep the source snapshot's location in the log.** If a number is questioned in three weeks, the copy is what answers it.
- **No client data in the log beyond what the deliverable already contains.** Reference rows by key, not by copying the row.

## Template

```markdown
# Deliverable gate: [artifact name] [version]
Run: [date and time, who ran it]
Artifact: [path, and the hash or version if the file is versioned]
Source: [path or query, and the date it was pulled]
Snapshot: [where the pre-write copy lives]

## State
PASS / PASS WITH LABELS / FAIL / BLOCKED

## Checks
| # | Check | Result | Evidence (command and output, or both numbers) |
|---|---|---|---|
| 1 | Row count | | |
| 2 | Key uniqueness | | |
| 3 | Control total | | |
| 4 | Column set | | |
| 5 | Figures traced | | |
| 6 | Renders compared | | |

## Numbers and their sources
| Figure in the deliverable | Value | Source location | Recomputed |
|---|---|---|---|
| | | | |

## Untraced or labelled
| Number | Why unverified | Who accepted the label | Date |
|---|---|---|---|
| | | | |

## Not checked
- [check]: [what blocked it], [what would unblock it]

## Fixes applied after a failed check
- [what failed], [what changed], [re-checked on, with the result]

## Sources and assumptions
- [files, queries, dates]
```

## A filled example

```markdown
# Deliverable gate: November performance summary v3
Run: 2 December 2026, 09:40, [name]
Artifact: summary/nov-performance-v3.xlsx
Source: leads_nov.csv (pulled 1 December 2026, 18:10), demos_nov.csv, invoice 2026-11-2291
Snapshot: summary/archive/leads_nov-20261201.csv

## State
FAIL

## Checks
| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Row count | 1,842 source / 1,842 output | wc -l, 1843 both files |
| 2 | Key uniqueness | 61 duplicates, 1,781 unique | uniq -d, wc -l |
| 3 | Control total | 86,574 vs 86,421, delta 153 | awk sum, col 7 |
| 4 | Column set | same 12 columns, same order | diff of header lines |
| 5 | Figures traced | 9 of 11 traced, 2 unverified | map below |
| 6 | Renders compared | v2 said 12.6%, v3 says 12.4%, inputs differ by 22 rows | export line counts |

## Numbers and their sources
| Figure | Value | Source | Recomputed |
|---|---|---|---|
| Leads | 1,842 | leads_nov.csv rows | 1,842 |
| Unique leads | 1,781 | col 3, distinct | 1,781 |
| Lead-to-demo | 12.4% | 229 / 1,842 | 12.86% (229 / 1,781) |
| Cost per lead | $47 | 86,574 / 1,842 | $48.61 (86,574 / 1,781) |
| Spend | $86,574 | invoice 2026-11-2291 | 86,574 |

## Untraced or labelled
| Number | Why unverified | Who accepted | Date |
|---|---|---|---|
| 3.2 days to first demo | CRM field not in export | not accepted | - |

## Not checked
- Cell-level audit beyond the control total: no cell-level source for the demos file, would need the CRM export.

## Fixes applied after a failed check
- Row-level dedupe added on email, re-ran 2 Dec 10:15, rate recomputed to 12.86%.
- Amount 1,153 to 1,000 in row ACC-4471 corrected, control total now 86,574 on both.

## Sources and assumptions
- Export pulled 1 December, after month close. Invoice number read from the PDF, not the email subject.
```

## What the filled example shows

The log is useful because of three lines a status update would have dropped: the delta of 153 with no rows missing, the two unverified figures, and the fact that the two renders used different exports. Each of those is a question someone can pick up and finish. A log that said "checked, all good" would have carried none of it.
