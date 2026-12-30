# Compliance and Consent

This is the working summary, not legal advice. The full country matrix lives in the prospecting skill's [compliance reference](../../prospecting/references/compliance.md); read that first when the list crosses a border. What follows is the part that changes when the person was once a customer.

## The one thing that changes

A prior relationship can supply a lawful basis that a cold list does not have. It does not supply a general licence. Four limits come with it:

1. **Similar products.** The soft opt-in covers products similar to what they bought. A different product line is a new question.
2. **An opt-out at collection and in every message.** If the opt-out was never offered, the soft opt-in is weaker than it looks.
3. **An expiry.** Every implied consent has a clock, and a record from four years ago is usually outside it.
4. **One brand, one basis.** A customer of one brand is not a consented contact for a sister brand, even when the same company owns both.

## Jurisdictions

| Market | B2B email to a former customer | What to keep |
|---|---|---|
| **UK** | Allowed under legitimate interest for corporate subscribers (limited companies, LLPs, public bodies). Sole traders and partnerships are treated as individuals: consent needed | A documented legitimate-interest assessment, the opt-out route, and the date of the last transaction |
| **EU, general** | Similar-products soft opt-in where the member state implements it, with an opt-out at collection | The transaction record, the notice text, and the objection route |
| **Germany, Italy** | Prior consent required, B2B included. Do not treat a past purchase as consent | Written consent, or do not send |
| **US** | No prior consent needed for B2B. Opt-out honored within 10 business days, physical postal address, no deceptive headers or subjects | The opt-out log and the address used |
| **Canada** | Implied consent from an existing business relationship: two years after the last purchase, six months after the last inquiry | The transaction or inquiry date, per contact |
| **India** | DPDP Act 2023: notice and consent, with limited legitimate uses. Erasure on request | The notice record and the purpose it named |
| **Australia** | Consent or a functional unsubscribe, with the Spam Act's identification rules | The unsubscribe log and the sender identification |

If the user's list spans markets they have not thought about, say so and segment by jurisdiction rather than applying the loosest rule to everyone.

## Records

Per row, and kept with the list:

- The basis: customer, closed-lost, inbound inquiry, event attendee, trial.
- The evidence: deal id, ticket id, form id, event, with a date.
- The consent or legitimate-interest note, and the notice text they saw.
- The jurisdiction applied, and the expiry date if the basis is implied.
- The verification date for the current employer and address.

A list without this is a list the user cannot defend, and the first regulator letter or the first "where did you get my details" reply asks exactly these questions.

## Deletion versus suppression

- **Suppression** is a marketing choice: do not contact this person again.
- **Deletion** is a rights request: remove the personal data, keep only what is needed to honor it.
- A deletion request takes the person out of every lane, every tool, and every export, including the ones sitting in a spreadsheet from last quarter.
- Keep the minimum suppression record: email hash or address, the date, and the fact of the request. Nothing else.
- An unsubscribe is not a deletion. Honor it as a suppression, and offer deletion if they ask.

## Things that go wrong

- **A former customer's consent used for a new product.** The most common real-world failure, and the one that generates complaints.
- **Sister brands sharing a suppression list but not a consent record.** Shared opt-outs are fine. Shared consent is not.
- **A purchased or inherited list inside the CRM.** An acquired company's database arrives with no basis attached. Treat it as a cold list, and verify the basis before it is used.
- **Data appended from a broker onto customer records.** Enriched phone numbers and personal emails are new personal data with their own basis. Do not append, then email.
- **An agent replying on its own.** A former customer who answers gets a human. If an agent does answer, it may not promise a price, a date, a discount, or a legal position without the user's approval.
- **A "where did you get my email" reply.** Answer honestly and specifically: the deal, the date, the record. That reply is a compliance test, and a vague answer turns a customer into a complaint.

## If the user is in a regulated industry

Health, finance, legal, and education add sector rules on top of the marketing ones, and a past customer's data may be subject to professional confidentiality rather than marketing law. Ask before assuming the marketing rules are the whole picture.
