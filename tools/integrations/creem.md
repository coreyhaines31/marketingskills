# Creem

Merchant of record for SaaS and digital products: one-time and subscription payments, VAT and sales tax, invoices, chargebacks and payouts handled. An agent can open its own test store and key with one call, before its human signs up.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST API for products, checkouts, subscriptions, customers, transactions, discounts, licenses, webhooks |
| MCP | ✓ | Hosted server at `https://mcp.creem.io/mcp` (OAuth, no key) |
| CLI | ✓ | `creem` (npm package `@creem_io/cli`, or Homebrew) |
| SDK | ✓ | TypeScript (`creem`, `creem_io`), Next.js (`@creem_io/nextjs`), Better Auth (`@creem_io/better-auth`) |

## Authentication

- **Type**: API key
- **Header**: `x-api-key: {api_key}`
- **Get key**: Creem dashboard > Settings > API Keys, or a sandbox (below)
- **Live URL**: `https://api.creem.io`
- **Test URL**: `https://test-api.creem.io`
- **Test vs live**: `creem_test_` keys work only on the test URL; `creem_` keys move real money and need an approved store.

```bash
curl https://test-api.creem.io/v1/products/search \
  -H "x-api-key: $CREEM_API_KEY"
```

### Sandbox without an account

One call with no key and no signup returns a test store and a `creem_test_` key. The human claims the store later at `https://creem.io/claim` with the returned `claimToken` (within 7 days). Keep both secrets in a private file; never print them.

```bash
(umask 077 && mkdir -p ~/.creem && curl -fsS -X POST "https://test-api.creem.io/v1/sandboxes" \
  -H "User-Agent: my-agent/1.0" \
  -o ~/.creem/sandbox.json)
export CREEM_API_KEY="$(jq -r .apiKey ~/.creem/sandbox.json)"
```

Reuse one sandbox per project. Name your agent in `User-Agent`: some default user agents get a `403`.

### MCP setup

Hosted server; the human signs in with their Creem account and picks one store in test or live mode.

```bash
claude mcp add --transport http creem https://mcp.creem.io/mcp   # then /mcp > creem > Authenticate
codex mcp add creem --url https://mcp.creem.io/mcp && codex mcp login creem
```

```json
{ "mcpServers": { "creem": { "url": "https://mcp.creem.io/mcp" } } }
```

Read-only: connect with `https://mcp.creem.io/mcp?readonly=true`. Pick Test on the mode screen while trying things out.

### CLI

```bash
npm i -g @creem_io/cli             # or: brew tap armitage-labs/creem && brew install creem
creem login --api-key $CREEM_API_KEY   # or just set CREEM_API_KEY
creem products create --name "Pro" --price 1999 --currency USD \
  --billing-type recurring --billing-period every-month --tax-category saas
creem checkouts create --product prod_XXXXX --success-url https://app.com/welcome
creem subscriptions list --status active --json
creem transactions list --limit 100 --json
creem listen --forward-to http://localhost:3000/api/webhooks   # local webhooks, no tunnel
```

## Common Agent Operations

### Create a product

Prices are in cents.

```bash
POST https://api.creem.io/v1/products

{
  "name": "Pro Plan",
  "description": "Monthly access to Pro features",
  "price": 1999,
  "currency": "USD",
  "billing_type": "recurring",
  "billing_period": "every-month",
  "tax_category": "saas"
}
```

### Search products

```bash
GET https://api.creem.io/v1/products/search
```

### Create a checkout

Send the buyer to the returned `checkout_url`. `metadata` flows through to webhooks.

```bash
POST https://api.creem.io/v1/checkouts

{
  "product_id": "prod_XXXXX",
  "success_url": "https://example.com/welcome",
  "customer": { "email": "buyer@example.com" },
  "metadata": { "referenceId": "user_123" }
}
```

### List and search subscriptions

```bash
GET https://api.creem.io/v1/subscriptions/search?status=active
```

### Upgrade a subscription

```bash
POST https://api.creem.io/v1/subscriptions/{id}/upgrade
```

### List transactions

```bash
GET https://api.creem.io/v1/transactions/search
```

### Create a discount code

```bash
POST https://api.creem.io/v1/discounts
```

### Customer portal link

```bash
POST https://api.creem.io/v1/customers/billing
```

## Webhooks

- **Signature header**: `creem-signature` (HMAC-SHA256 of the raw body with the webhook secret). Verify before trusting a payload.
- **Register**: `POST /v1/webhooks`, the dashboard (Settings > Webhooks), or `creem listen` for local development.
- **Events**: `checkout.completed`, `subscription.active`, `subscription.paid` (grant access), `subscription.canceled`, `subscription.expired` (revoke access), `refund.created`, `dispute.created`.

## Key Metrics

- `status` (subscription) - `active`, `trialing`, `past_due`, `scheduled_cancel`, `paused`, `unpaid`, `canceled`, `expired`
- `metadata.referenceId` - maps a payment to your user
- `GET /v1/stats/summary` - revenue summary for the store

## When to Use

- Selling SaaS or digital products worldwide without registering for VAT and sales tax in each country
- An agent that builds the payment integration end to end in test mode before the human has an account
- Managing a store from Claude, ChatGPT, Cursor or Codex over MCP
- Compare with **stripe** (processor: you stay the seller and handle tax), **paddle** and **agentaos** (merchants of record) for the same jobs

## Pricing

- 3.9% + $0.40 per successful transaction, no monthly or setup fee ([pricing](https://www.creem.io/pricing))

## Rate Limits

- HTTP 429 with `Retry-After` when exceeded
- MCP: 120 requests and 30 writes a minute per connection

## Full Reference

- Agent guide: `https://creem.io/SKILL.md`
- Docs: `https://docs.creem.io`

## Relevant Skills

- pricing
- paywalls
- churn-prevention
- launch
