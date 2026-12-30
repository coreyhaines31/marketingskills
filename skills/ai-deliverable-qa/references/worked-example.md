# Worked example

One small deliverable, three checks, three different outcomes. The numbers are illustrative and built so every line can be recomputed by hand. They are not a benchmark and not taken from a client.

## The setup

A monthly performance summary for a client, produced by an agent from three inputs:

- `leads_nov.csv`, 1,842 data rows plus a header, one row per form submission, with `email` in column 3 and `amount` in column 7.
- `demos_nov.csv`, 229 demo bookings for the month.
- An invoice total of $86,574 for the month's spend.

The draft summary says three things:

1. 1,842 leads generated.
2. 12.4% lead-to-demo rate.
3. $47 cost per lead.

All three are wrong. None of them looks wrong.

## Check 1: the count, which passes

```bash
wc -l leads_nov.csv        # 1843
```

1,843 lines minus the header is 1,842 data rows. The lead count matches the source, and the agent got it by counting, which is the one thing it did right. Note that this check passing is what makes the rest look safe.

## Check 2: the key, which fails

```bash
tail -n +2 leads_nov.csv | cut -d, -f3 | sort | uniq -d | wc -l   # 61
```

61 email addresses appear more than once. The export includes one row per form submission, and 61 people submitted twice. Unique leads:

1,842 - 61 = **1,781**

Now recompute both derived figures:

- 229 / 1,781 = 0.128578 = **12.86%**, not 12.4%.
- 86,574 / 1,781 = 48.6098 = **$48.61**, not $47.

The draft's arithmetic was correct at every step. 229 / 1,842 = 0.12432, and 86,574 / 1,842 = 47.00. The denominator carried 61 rows that should not have been there, and every figure built on it inherited the error.

**What this costs.** The rate is 0.4 points understated and the cost per lead is $1.61 understated. Budget $47 per lead for 1,781 leads and you set aside $83,707. The same 1,781 leads cost $86,574, so the plan is short by $2,867. That is the arithmetic of one duplicated column.

**Why re-reading would not find it.** The paragraph is fluent, the numbers agree with each other, and the table's own total adds up. There is no inconsistency anywhere in the output. The inconsistency is between the output and a count nobody ran.

## Check 3: the second render, which disagrees

The deck was rebuilt the next morning. Monday said **12.6%**. Tuesday said **12.4%**. Nobody edited the number.

Monday's run used an export pulled before the last week closed, 1,820 rows:

- 229 / 1,820 = 0.12582 = 12.6%

Tuesday's run used the full month, 1,842 rows:

- 229 / 1,842 = 0.12432 = 12.4%

Both are correct arithmetic on the input each was given, and both are wrong, because neither counted the key column. The true figure is 12.86%.

Three numbers, 12.6%, 12.4%, and 12.86%, each defensible, one correct, and no way to tell which from the artifacts alone.

**The rule.** A disagreement between renders is a question, not a rounding. Diff the inputs first: 1,820 against 1,842 is 22 rows, which is a week. That tells you Monday used a partial month and the fix is a complete window, not a different percentage. Only then does the key count explain the remaining gap.

**The trap inside the trap.** The instinct on seeing 12.6% and 12.4% is to keep the newer one, because newer inputs are usually better. Here the newer one was closer and still wrong by 0.46 points. Newness is not evidence.

## Check 4: the control total, which catches a cell

A fourth failure, inside the same deliverable. `summary_rows.csv` is the table the summary itself carries. The row count passed and the key count passed, and the table still held a wrong number.

```bash
awk -F, 'NR>1{s+=$7} END{printf "%.0f\n", s}' leads_nov.csv    # 86574
awk -F, 'NR>1{s+=$7} END{printf "%.0f\n", s}' summary_rows.csv # 86421
```

A difference of 153, with no rows missing. One cell had been changed: an amount of 1,153 became 1,000. A row-level check cannot see this, because the row is present and its key is unique. Only the total, or a cell-by-cell diff, sees it.

To find the row, join both files on the key and print where the amount differs:

```bash
join -t, <(tail -n +2 leads_nov.csv      | cut -d, -f1,7 | sort) \
         <(tail -n +2 summary_rows.csv   | cut -d, -f1,7 | sort) \
  | awk -F, '$2 != $3 {print $1, $2, $3}'
```

One line out. That line is the evidence, and it goes in the record with the two values beside each other.

**The lesson from the cell.** A control total is the cheapest check in the whole procedure and the only one that catches a change at cell level. Pick the column where a single wrong cell would matter most: money, revenue, quantity. Not a count, which you have already checked twice.

## What the gate said

| Check | Result | Evidence |
|---|---|---|
| Row count | 1,842 source / 1,842 output | `wc -l` both files |
| Key uniqueness | 61 duplicates, 1,781 unique | `uniq -d \| wc -l` |
| Control total | 86,574 vs 86,421, delta 153 | `awk` sum both files |
| Rate recomputed | 12.86%, not 12.4% | 229 / 1,781 |
| Cost per lead recomputed | $48.61, not $47 | 86,574 / 1,781 |
| Renders compared | 12.6% and 12.4%, inputs differ by 22 rows | export line counts |

**State: FAIL.** Five of the six checks failed. The artifact does not go out. The summary is rebuilt from the deduplicated export, the window is restated as the full month, and the cell difference is traced to its row before the next render.

The whole check took a handful of commands and about ten minutes. The alternative was a client planning a budget on a rate that was wrong in a direction that flattered nobody and that no reader would ever have questioned.
