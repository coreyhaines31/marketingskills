# List Verification

The CRM is a record of the past. This file is how you check which parts of it are still true, in the order that costs least.

## Order of checks

Cheap and fatal first, expensive and cosmetic last.

1. **Suppression** (free, and getting it wrong is the only unrecoverable mistake).
2. **Ownership** (is a rep working this, is there an open deal).
3. **Existence of the person** (still at the company, still in a relevant role).
4. **Existence of the company** (alive, not acquired into a group that blocks contact, not a competitor).
5. **Address validity** (verified within 7 days of send).
6. **The one-line test** (why this person, now).
7. **Send-day re-check** (segment membership against the CRM on the day).

## 1. Suppression

Build one ledger, shared across every lane and every tool, with a row per person and these fields:

| Field | Notes |
|---|---|
| Email and domain | The key. Normalize case; keep the domain separately for company-level rules |
| Status | Contacted, staged, draft, replied, opted out, bounced, complained, deleted, do-not-contact |
| Lane | Which brand or offer last contacted them |
| Last contact date | Drives the cooldown |
| Basis | Customer, closed-lost, inbound, scraped, unknown |
| Consent state | Opt-in, soft opt-in, legitimate interest, implied, none |
| Source of the relationship | Deal id, ticket id, form id, with a date |

Rules:

- **A deletion request beats everything.** The person comes off every lane, and you keep only the minimum record needed to keep them off.
- **A complaint blocks the account**, not just the person, until a human clears it.
- **A bounce blocks the address.** Two bounces on the same domain blocks the domain until it is explained.
- **Cooldowns**: 90 days for a repeat contact in the same lane, 60 days after another lane's contact when one company runs several brands. A different person at the same company inside those windows is a warning, not a free pass.
- **Active opportunities, open renewals, and live escalations are out.** They belong to the rep or to support.

The prospecting skill's suppression-ledger rules are the same ledger; use one, not two.

## 2. Ownership

- Who owns the record in the CRM, and does that person still work there?
- Is there an open deal, a pending renewal, or a support escalation on the account?
- Is the account on a named-account or do-not-touch list that sales maintains outside the CRM?

If a rep owns it, the message goes to the rep first. An outbound email that lands in an active deal costs the company a discount and the rep a quarter.

## 3. Does the person still exist there

This is where past-customer lists fail, and where the value is.

- Check the current employer and title at the source: the company site, a press release, the person's public profile.
- Record the URL and the date checked, per row. "Verified 30 December" is a field, not a memory.
- If the person moved, the row is not dead. It becomes a champion move, which is a better row than the one you started with.
- If the person left and you cannot find where, the row is dead. Do not send to the old address hoping.

## 4. Does the company still exist as you think it does

- Acquired or merged: the buyer may have a group-wide contact policy, and the brand may have its own team.
- Rebranded: the domain changed, and the old one may be a parked page or someone else's.
- Closed: the site is down, the domain is for sale.
- Now a competitor, a partner, or a customer: three different answers, none of them "send the win-back".
- Sanctions and export controls, for any account outside the home market. If the list touches restricted parties, stop and check rather than guess.

## 5. Address validity

- Verify right before upload, and again within 7 days if the list sat.
- Keep only the safest results: valid, plus accept-all addresses that a deeper pass resolves to valid. Drop what is still accept-all unless the user opts in.
- Skip role addresses (info@, hello@, sales@) for this motion. A win-back to a role address is a message to nobody in particular, which defeats the point.
- Past-customer addresses decay slower than scraped ones, but they still decay. The person may have left and the address may now be a shared alias.

## 6. The one-line test

For every row, write one line: why this person, why now. If the line is "former customer", the row is not ready. If the line is "churned in March over the reporting bug, which shipped in October", it is.

Then the swap test: read the message under a different row's name. If it still fits, it was never personal and the row should be cut or the copy rewritten.

## 7. Send-day re-check

The most common way this motion embarrasses a company:

- A churned customer landing in a welcome or onboarding sequence because the lifecycle tool reads the same email.
- A former champion in a cold sequence because the two lists were merged.
- A customer who came back last week getting a win-back email.

Before the first send of any wave, re-run the segment query against the CRM and diff it against the file you are about to load. Two minutes, and it catches all three.

## What to hand back with the list

- Rows started, rows after suppression, rows after verification, rows after the one-line test.
- Every row you cut and why, in one line each, so the user can overrule a cut rather than discover it.
- The verification date, per row, and the source for each employer or title you asserted.
- The consent basis applied, and the jurisdiction assumptions you made.
- Anything you could not verify, named as unverified rather than dropped quietly.
