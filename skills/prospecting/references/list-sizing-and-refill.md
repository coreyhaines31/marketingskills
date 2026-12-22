# List Sizing and Refill

How to size and segment a list when outbound runs as experiments, check it against a suppression ledger before validation, and keep campaigns stocked through rolling sprints without letting unvalidated, repeated, or mismatched leads in.

For testing whether a signal works, see [signal-testing.md](signal-testing.md). For validation and dedupe, see [sourcing-and-enrichment.md](sourcing-and-enrichment.md).

## Segment first, then source

Build one list per segment or signal, not one big list. In one project, the narrow, specific segment got about 3× the human replies per contacted lead of the broad one (5.9% against 2.1%). A segment is narrow when one problem fits all of it.

Before pulling a single lead, write the segment's pain in one line: "[Who] struggles with [problem] because [reason]." If two parts of the list need different lines, they are two segments.

## Cohort size

| Motion | Default cohort | Why |
|--------|----------------|-----|
| SaaS / B2B | About 80 leads | Big enough to read, small enough to kill |
| Local SMB | About 100 leads | Lower reply rates need more sends per read |

Under about 25 leads, a cohort can't say anything on its own. In one set of runs, lists of 1, 17, 19, 26, 37, 54, and 73 leads were built across different signals; the ones under 25 could only be read together with others. For a list that small:

- **Merge** it with another list that shares the same pain line and offer, keeping `signal_name` so the readout can still split them, or
- **Wait** for the next wave to fill it.

A campaign of 1 to 20 leads is not worth running alone. Write the lead count per segment down before launch, next to the readout date. A pilot split between a signal and a control arm is the exception: run it small to catch a large effect, and say that up front (see [signal-testing.md](signal-testing.md)).

## Order of operations

Validation costs credits, so cut before you validate:

1. **Source** candidates for one segment, from one source or signal.
2. **Cut obvious non-fits**: competitors, wrong persona, out of ICP.
3. **Run the suppression check** against the ledger below: bounced, unsubscribed, do-not-contact, already queued, and anyone inside a cooldown. This replaces separate dedupes against the sending workspace, the blocklist, prior campaigns, and sister brands. Keep one contact per company per campaign.
4. **Validate** what's left (see the catch-all policy in [sourcing-and-enrichment.md](sourcing-and-enrichment.md)).
5. **Tag and route**: persona, wave, source tool, signal, signal date, signal quote, signal URL.
6. **Write the leads back to the ledger** as `staged`.

## Suppression ledger

Run every candidate list against a shared suppression ledger **before validation and before upload**. Checking first means you don't spend validation credits on leads you'll drop, and campaigns stop hitting the same people over and over.

The ledger is one record of every lead you have touched or queued, across every lane (an offer, brand, or product line that runs its own campaigns). A spreadsheet or a CRM view works. One row per person per lane:

| Column | Example |
|--------|---------|
| email | jordan@example.com |
| company_domain | example.com |
| lane | brand-a-audits |
| status | draft · staged · queued · contacted |
| last_contacted | 2026-11-04 |
| bounce_or_unsub | none · bounced · unsubscribed · do-not-contact |
| campaign | the campaign name, so a hit can be traced |

**Default rules** (tune the windows, but write them down):

| Situation | Rule |
|-----------|------|
| Bounced, unsubscribed, or on the do-not-contact list | **Never contact again, in any lane.** |
| Already in a draft, staged, or queued sequence anywhere | Don't add them to another campaign. |
| Contacted in this lane | 90-day cooldown before a repeat contact. |
| Contacted in another lane at the same company (several offers or brands) | 60-day cooldown. |
| A different person at the same company domain inside those windows | Warning: review before adding. Optionally enforce one contact per company. |

**How to run the check:**

1. Match on email first, then on company domain for the company-level rules.
2. Drop hard blocks (bounced, unsubscribed, do-not-contact, already queued) automatically.
3. Drop leads inside a cooldown, or hold them with a "release after" date.
4. Put same-company warnings in a short review list instead of deciding silently.
5. **Write the survivors back to the ledger as `staged`** the moment they go into a campaign, so a parallel list build sees them.

After sending, update `status`, `last_contacted`, and `bounce_or_unsub` from the sending tool's events (bounces and unsubscribes at least daily). A ledger that only gets read never stops anything.

This is the same dedupe the main skill's quality check names ("deduped against the workspace, do-not-contact list, prior campaigns, and sister brands"), run as one ledger with explicit windows instead of a set of separate lookups.


## Weekly refill

A running campaign needs fresh leads. Refill it the same way every week:

1. **Pull** new candidates from the same sources and filters.
2. **Run the suppression check** against the ledger, before any validation.
3. **Tag each lead with a persona** using the persona signal packs below.
4. **Validate**, then re-validate anything that sat more than 7 days before upload.
5. **Route** each lead to the campaign for its persona.
6. **Hold the rest.** Leads whose persona has no campaign yet go in a hold file, not into the nearest campaign. When the hold file reaches cohort size, it becomes a campaign.
7. **Set the `wave` variable** (`w1`, `w2`, ...) on every lead, so refills inside one campaign stay separable in the readout.

## One campaign per lead source or signal

Route each source or signal to its own campaign: job-post leads in one, funding-list leads in another, directory leads in a third. Attribution stays clean, because any difference between campaigns points to the source. The copy, offer, and CTA permutations are then tested inside each campaign through its step-1 slots, not by mixing sources. How those slots and permutations work is in the **cold-email** skill's experiment-design reference; don't duplicate it here.

A refill goes into the campaign for its source and persona. A refill from a new source starts a new campaign.

## Rolling sprint staging

Keep three slots filled at all times, so the next campaign is ready before the current one runs out of new leads:

| Slot | State | Done by |
|------|-------|---------|
| **Live** | The current sprint's campaign, sending | Now |
| **Staged and validated** | The next sprint's list: sourced, suppressed against the ledger, validated, tagged, and copy written | Before the live sprint ends, for example by the middle of its second week |
| **On deck** | The sprint after that: sourced and cut to ICP, not yet validated | When the staged list is finished |

When the live campaign runs out of new leads, the staged list moves to live, the on-deck list gets suppressed and validated into staged, and a new on-deck list is sourced. Validate the staged list last, close to its launch, and re-validate anything that sat more than 7 days.

The capacity math that sets the deadline for the staged slot (runway in send days at your daily new-lead cap) is in the **cold-email** skill's sending-ops reference.

## Gated vs ungated top-up

| | Gated refill | Ungated auto top-up |
|---|---|---|
| What it is | The weekly recipe above | The sending tool's built-in lead finder adds leads to the campaign |
| Validation | Your validator and policy | Skips your validator |
| Persona routing | Yes | No |
| Use it for | The main supply | A volume backup only |

**Pause the ungated top-up first** when bounces rise, before touching anything else. Its leads are the ones that skipped validation. Tag its leads with their own `source_tool` and `wave` so they can be read and cut separately.

## Persona signal packs

A persona signal pack is the written rule set for tagging a lead to one persona. It makes tagging fast and consistent, and lets the weekly refill run without judgment calls.

```markdown
## Persona: [name, e.g. founder_agency]

**Title rules:** [include: Founder, Owner, Managing Director] [exclude: Intern, Assistant]
**Company rules:** [industry, size band, geography, business model] [exclude: competitors, agencies we partner with]
**Signal rules:** [which signals qualify, with the freshness window for each]
**Pain line:** [one line: who struggles with what, and why]
**Target campaign:** [campaign name, or "hold" if none yet]
```

One pack per persona. A lead that matches no pack goes to the hold file; a lead that matches two goes to the one with the stronger signal.

## Lead sheet columns

Add these to every lead sheet for experiment-run outbound, alongside the standard columns in SKILL.md:

```csv
persona,wave,source_tool,signal,signal_date,signal_quote,signal_url
```

- **`signal_quote`**: at least 3 words copied verbatim from the public signal (job post, podcast, post, site page, tech stack listing), so the cold email's first line can quote it. Copy it exactly; don't paraphrase or fix typos.
- **`signal_url`** and **`signal_date`**: where and when it was published, so the quote can be checked before sending and its freshness judged.
- Leave all three blank when there is no real signal. The email then opens with a problem-first question instead of an invented compliment (see the **cold-email** skill's personalization reference).

## Common mistakes

- Sourcing one broad list and segmenting it after the fact.
- Running a 15-lead campaign and reading its reply rate as a result.
- Validating before cutting competitors and duplicates, and paying for leads you'll drop.
- Validating before the suppression check, then dropping half the list for cooldowns you already knew about.
- Reading the ledger but never writing back to it, so two list builds stage the same people.
- Waiting for the live campaign to run dry before sourcing the next list.
- Pushing an unmatched persona into the nearest campaign instead of the hold file.
- Leaving the ungated top-up running while bounces climb.
- Mixing refill waves with no `wave` field, so the readout can't tell week 1 from week 4.
