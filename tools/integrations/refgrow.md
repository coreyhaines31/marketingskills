# Refgrow

Affiliate and referral programs for software, with an embedded partner dashboard and sales tracking from Stripe, Paddle, Lemon Squeezy, Polar, Dodo Payments and Creem.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST API v1 for affiliates, referrals, conversions, coupons, payouts, stats, program settings and outgoing webhooks |
| MCP | ✓ | Hosted at `https://refgrow.com/mcp` with OAuth sign-in, or local over stdio with an API key |
| CLI | ✓ | npm package `refgrow` |
| SDK | - | JavaScript tracking script and embeddable widget |

## Authentication

- **Type**: Bearer API key
- **Header**: `Authorization: Bearer rgk_...`
- **Get key**: Settings > API Keys in the Refgrow dashboard. A key belongs to one program and is shown once.
- **Env var**: `REFGROW_API_KEY` (read by the CLI and the local MCP server)
- **MCP**: `claude mcp add --transport http refgrow https://refgrow.com/mcp`, then sign in through the browser and pick a program. Any client that supports remote servers with OAuth can use the same URL.

## Install in an app

Add the tracking script to every page:

```html
<script src="https://scripts.refgrowcdn.com/latest.js" data-project-id="PROJECT_ID"></script>
```

It reads `?ref=CODE` from the URL and keeps the code in the `refgrow_ref_code` cookie. Pass that code when the server creates a Stripe Checkout session:

```javascript
const session = await stripe.checkout.sessions.create({
  // ...other parameters
  metadata: { referral_code: req.cookies.refgrow_ref_code || null },
});
```

The program owner connects the payment provider in the dashboard. For the other providers and for framework-specific snippets, ask the API:

```bash
GET https://refgrow.com/api/v1/provider-instructions?provider=paddle
GET https://refgrow.com/api/v1/snippets?framework=nextjs
```

## Common Agent Operations

### Check what is still missing in the setup

```bash
GET https://refgrow.com/api/v1/setup-status
GET https://refgrow.com/api/v1/integration-status
```

### Program stats for a period

```bash
GET https://refgrow.com/api/v1/stats?from=2026-12-01&to=2026-12-31
```

### List and add affiliates

```bash
GET https://refgrow.com/api/v1/affiliates?limit=50&offset=0&status=active

POST https://refgrow.com/api/v1/affiliates
Content-Type: application/json

{"email": "alice@example.com", "referral_code": "ALICE10"}
```

### List purchases that have no recorded payout

```bash
GET https://refgrow.com/api/v1/conversions?type=purchase&paid=false
```

### Record a sale from a billing system without a webhook

```bash
POST https://refgrow.com/api/v1/conversions
Content-Type: application/json

{
  "type": "purchase",
  "email": "customer@example.com",
  "base_value": 99,
  "base_value_currency": "USD",
  "referral_code": "ALICE10",
  "reference": "order_1042"
}
```

The commission is calculated from the program settings. Send your own transaction ID in `reference`.

### Partners due on the latest payout day

```bash
GET https://refgrow.com/api/v1/payouts/due
```

### The same data from the CLI

```bash
export REFGROW_API_KEY=rgk_...
npx refgrow whoami
npx refgrow affiliates list --json
npx refgrow conversions list --csv
```

Creating, updating and deleting change live program data. Preview the values with the program owner first.

## Outgoing webhooks

Events: `conversion.created`, `conversion.updated`, `referrer.payout_preferences`. Manage endpoints in the dashboard or through `/api/v1/outgoing-webhooks`. Available from the Pro plan.

## Rate Limits

- 100 requests per minute per API key
- `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` headers on every response

## When it fits, and its limits

- Fits: a software product with online payments that wants its own users to become partners inside the app, or outside partners to join through a hosted portal.
- Payouts: owners record payments they send themselves, or pay through their own PayPal or Wise account from the Pro plan. Refgrow does not hold the money.
- Mobile apps: App Store and Google Play purchases have to be reported through the API. There is no store integration.
- Shops: there is no Shopify or WooCommerce app.
- The API and MCP server are included in every paid plan. See the [pricing page](https://refgrow.com/pricing).

## Relevant Skills

- referrals
- launch
- pricing

## Links

- API reference: https://refgrow.com/docs/api-reference
- OpenAPI spec: https://refgrow.com/api/v1/openapi.json
- MCP server: https://refgrow.com/docs/mcp-server
- CLI: https://refgrow.com/docs/cli
- Stripe setup: https://refgrow.com/docs/stripe
