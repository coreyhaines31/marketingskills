# Checks by deliverable

The four moves in the main skill, applied to each type. Run the list for the type in front of you, in order, and record the result of each line. A check you could not run is "not checked", never a pass.

## Any deliverable, before the type-specific list

- [ ] Artifact path and version recorded, and it is the file that will actually be sent.
- [ ] The source recorded, with its path or query and the date it was pulled.
- [ ] The source copied aside, if the process will write to it.
- [ ] The agent's own account of what it did, read but not trusted.
- [ ] The diff of what changed, read for deletions first.

## Spreadsheet or CSV

| Check | Pass condition | How |
|---|---|---|
| Row count | Output rows equal source rows, or every missing row is explained by name | `wc -l`, both files |
| Key uniqueness | No duplicate on the natural key, unless duplicates are expected and labelled | `sort \| uniq -d \| wc -l` |
| Column set | Same names, same order, none mostly empty | `diff` of the header lines |
| Control total | One numeric column sums to the same value in both, within rounding | `awk -F, '{s+=$7} END{print s}'` |
| Blank cells | No blanks in the key, date, or amount columns | `awk -F, 'NR>1 && ($1==""\|\|$2==""\|\|$7=="")' \| wc -l` |
| Date range | Earliest and latest date match the source's range | `sort \| head -1`, `tail -1` |
| Filters | Every filter applied is one the brief asked for | Read the script, not the output |

A file that passes every row above and fails the control total has a cell-level problem, not a row-level one. Find the row where the running total diverges.

## Written report or audit write-up

| Check | Pass condition | How |
|---|---|---|
| Figure inventory | Every numeral in the document appears in a row map with a source location | Build the map before reading the prose |
| Recompute | Each figure recomputed from the source, not copied | Show the arithmetic in the record |
| Derived claims | Every "roughly", "almost", "about" has a number behind it | Convert to a number, then check |
| Named parties | Every person, company, and product name traced to a document | Search the source for the exact string |
| Scope | The definition used matches the definition in the brief | Quote both side by side |
| Windows | Every rate divides matching closed windows | Restate both over the same period |
| Unverified numbers | None standing unmarked | Drop, replace, or label |
| Attribution | Every quoted claim has its source named in the document | Read the citations, open two of them |

The row map is the deliverable of this section. If you cannot produce one, the report is not checked, whatever else passed.

## Deck

| Check | Pass condition | How |
|---|---|---|
| Slide to sheet map | Every number on every slide appears in the appendix data | One line per slide in the record |
| Consistency | The same figure is the same on every slide it appears | Extract all numerals, group by value |
| Stated totals | Any "total", "average", or "%" recomputed from the appendix | Arithmetic in the record |
| Charts | The chart's data range matches the appendix, and the axis starts where the story needs it | Read the chart's data selection |
| Titles | Each slide title is a claim the slide's data supports | Read the title against its own table |
| Appendix | The appendix is the source, not a summary of it | Row count of appendix vs source |

A deck is where a figure most often changes between two renders, because decks get rebuilt. If the deck was rebuilt after the last check, the check is void.

## Code or script

| Check | Pass condition | How |
|---|---|---|
| Runs clean | Runs from a clean state with no manual steps | Run it, read the whole output |
| Output shape | Output rows and columns match the stated expectation | Count both |
| No silent handling | No bare `except`, no `errors='ignore'`, no filter that removes rows without a log line | Read every error path |
| Deletions visible | Every delete or overwrite is logged with what it removed | Read the write paths |
| Deterministic | Two runs on the same input produce the same output | Run twice, diff |
| Reversible | The prior state can be restored | Check the copy exists, do not assume |

Read the code for the one line that changes data, not for style. In the incidents above, the line that removed the rows was a normal-looking filter with a reasonable comment.

## Client email or message summarising a report

| Check | Pass condition | How |
|---|---|---|
| Numbers | Every figure in the message already passed in the report it summarises | Match message to report, figure by figure |
| Rounding | Rounding is consistent with the report and does not flatter | Compare to one decimal |
| Claims | No claim in the message that is absent from the report | Line by line |
| Recipients | Names, roles, and the To and CC lines match the brief | Read them, do not assume |
| Attachment | The attached file is the checked version | Open the attachment, do not trust the filename |

The last line catches a real and common failure: the message is right, the attachment is the previous draft.

## When the deliverable is several of these

Run the lists in this order: source and script first, then the spreadsheet, then the report or deck, then the message. Each layer inherits the layer under it. A figure that fails at the spreadsheet cannot be fixed at the message.

## Recording a check you could not run

Say what blocked it and what would unblock it. "Not checked: the CRM export requires a login I do not have" is a usable line. "Looks fine" is not.
