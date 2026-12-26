# BestAffiliatePrograms.cc

Directory of affiliate programs with keyless endpoints for a program's owner: what comparable programs pay, publishers who could promote the program, and a free listing.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | JSON over HTTPS. Publisher search and listing requests need no key; program search over REST needs a free key |
| MCP | ✓ | Hosted at `https://bestaffiliateprograms.cc/v1/mcp`, read-only, no key |
| CLI | - | Not available |
| SDK | - | Not available |

## Authentication

- **Publisher search, listing requests, MCP**: none
- **REST program search** (`/v1/programs`): `Authorization: Bearer $BESTAFFILIATEPROGRAMS_API_KEY`, 100 requests a day on the free plan
- **Get key**: bestaffiliateprograms.cc/app/api-keys
- **MCP setup**: `claude mcp add --transport http bestaffiliateprograms https://bestaffiliateprograms.cc/v1/mcp` or `codex mcp add bestaffiliateprograms --url https://bestaffiliateprograms.cc/v1/mcp`

Both keyless endpoints describe their fields, answers and errors on a plain `GET`.

## Common Agent Operations

### Set a commission from what comparable programs pay (MCP)

`get_commission_benchmarks` returns, for one category, how many programs publish a rate, the median and quartiles for percentage and flat commissions, the share that pays on renewals, and the median cookie window.

```json
{ "name": "get_commission_benchmarks", "arguments": { "category": "saas" } }
```

`list_categories` returns the valid keys.

### Read competitors' affiliate terms (MCP)

```json
{ "name": "search_affiliate_programs", "arguments": { "q": "invoicing software", "limit": 10 } }
```

Each record carries the commission, cookie window, network or software, sources, and the date its terms were last checked. `get_affiliate_program` takes a `slug` from these results.

### Find publishers who could promote the program

```bash
curl -s -X POST https://bestaffiliateprograms.cc/v1/publishers \
  -H "Content-Type: application/json" \
  -d '{"name":"Example App","website":"https://example.com","note":"Invoicing software for freelance designers."}'
```

Returns three websites, newsletters or channels, each with the page that shows the fit, why its readers would care, a public way to reach them where there is one, and a first line for the email. `gap: true` marks a page that covers competing products and does not mention this one. A new search takes up to two minutes; the result is kept, so repeat the same request if the client times out.

Adding `"more": true` searches for up to ten others and returns a description of each, a price, and `payPage`. Nothing is charged by the request: show `payPage` to the owner, who decides whether to buy.

### Request a free listing (writes)

This sends a listing request to a public directory. Send it with `"dryRun": true` first: the answer shows what would be sent and stores nothing. Show that to the owner, and send it without `dryRun` once they approve.

```bash
curl -s -X POST https://bestaffiliateprograms.cc/api/listing-update \
  -H "Content-Type: application/json" \
  -d '{"programName":"Example App","programWebsite":"https://example.com","email":"partners@example.com","termsUrl":"https://example.com/affiliates","note":"30-day cookie, monthly PayPal payouts from $50.","contactOk":true,"surface":"api","dryRun":true}'
```

`email` must be at the program's own domain, and `termsUrl` must be the public page that states the commission. With `contactOk: true` the owner gets a receipt with a private link to three publishers, then the outcome. To correct a listed program, send `slug` instead of `programName` and `programWebsite`.

## When it fits, and its limits

- Fits: setting a commission before launch, checking competitors' terms, building a first shortlist of partners, and requesting a listing in a directory affiliates search.
- It does not track referrals or pay affiliates. Pair it with affiliate software such as [rewardful.md](rewardful.md), [tolt.md](tolt.md) or [partnerstack.md](partnerstack.md).
- Benchmarks are the terms programs publish, not conversion rates or earnings.
- Publisher search is a starting shortlist found by an AI-assisted web search. Open each page before writing to anyone. The service does not contact publishers.
- Free: three publishers per program, the listing, and everything over MCP. Paid: further publishers at $2 each.
- A listing needs no account, badge or link back. Terms are read on the program's own page, usually within three days, and not every request is accepted. On a free listing the Join button shows affiliates other programs first; opening it on the program's own sign-up page is a paid option.

## Links

- Publisher search: https://bestaffiliateprograms.cc/v1/publishers
- Listing form for people: https://bestaffiliateprograms.cc/list-your-program
- API and MCP documentation: https://bestaffiliateprograms.cc/developers
- OpenAPI file: https://bestaffiliateprograms.cc/v1/openapi.json
