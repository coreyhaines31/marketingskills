# GTM Engine

CRM and outbound platform: accounts, contacts, deals, call and email activity, prospect search, and email campaigns behind one API and MCP server. Runs as the CRM itself or alongside HubSpot or Salesforce.

Facts below were checked against the [OpenAPI file](https://api.gtmengine.ai/openapi.json) and the [API docs](https://docs.gtmengine.ai/docs/api) on 2026-12-29.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.gtmengine.ai/v1`; OpenAPI file at `https://api.gtmengine.ai/openapi.json` |
| MCP | ✓ | Official hosted server at `https://api.gtmengine.ai/v1/mcp` (Streamable HTTP, OAuth) ([docs](https://docs.gtmengine.ai/docs/mcp)) |
| CLI | - | Use the API |
| SDK | ✓ | TypeScript: `@gtmengine/sdk` ([docs](https://docs.gtmengine.ai/docs/guides/sdk)) |

## Authentication

- **API**: API key in the `X-Api-Key` header. An admin creates keys in the app under Automation → API. Levels are `read`, `read_write`, and `automation` (needed for workflow, trigger, and agent endpoints). Use the lowest level that covers the job.
- **Env var** (convention): `GTM_ENGINE_API_KEY`
- **MCP**: OAuth sign-in, no key. The agent acts as the signed-in user and only sees tools that user's role allows. API keys don't work on the MCP server, so use the REST API for unattended runs.

### Connect the MCP server (Claude Code)

```bash
claude mcp add --transport http gtm-engine https://api.gtmengine.ai/v1/mcp
```

Then run `/mcp`, select `gtm-engine`, and authenticate in the browser.

## Common Agent Operations

Base URL: `https://api.gtmengine.ai`. Every request below needs the `X-Api-Key` header.

### Check who is already a customer or in a deal

```bash
POST https://api.gtmengine.ai/v1/records/accounts/search
X-Api-Key: $GTM_ENGINE_API_KEY

{
  "filters": [
    { "field": "relationship_type", "operator": "eq", "value": "customer" }
  ],
  "limit": 25
}
```

Run this before building an outbound list. Structured `filters` are free. Sending a plain-language `query` instead uses credits.

### Upsert an account and a contact

```bash
POST https://api.gtmengine.ai/v1/records/accounts/upsert

{ "account_name": "Acme", "domain": "acme.com", "tags": ["q1-outbound"] }
```

```bash
POST https://api.gtmengine.ai/v1/records/contacts/upsert

{
  "email": "jane@acme.com",
  "first_name": "Jane",
  "last_name": "Doe",
  "title": "VP Marketing",
  "account_ids": ["<account_id>"]
}
```

Accounts match on `domain` and contacts on `email`, so repeat calls update the record instead of duplicating it. Fields you leave out are unchanged.

### Find people who aren't in the CRM yet

Read the accepted filter values first (free). Unknown values are rejected.

```bash
GET https://api.gtmengine.ai/v1/prospects/filter-values
```

```bash
POST https://api.gtmengine.ai/v1/prospects/contacts/search

{
  "search_type": "criteria",
  "restrict_to_existing_accounts": false,
  "estimate_only": true,
  "people_filters": { "seniorities": ["<value from filter-values>"] },
  "company_filters": { "employeeRange": { "from": 50, "to": 500 } }
}
```

`estimate_only: true` returns only the match count and is free. Remove it to run the search, which uses credits once; further pages fetched with `search_after` are free.

### Import the people you want to keep

```bash
POST https://api.gtmengine.ai/v1/prospects/contacts/import

{
  "tag": "q1-outbound",
  "prospects": [
    { "linkedin_url": "<from the search result>", "name": "Jane Doe", "company_domain": "acme.com" }
  ]
}
```

Without `confirm: true` this is a dry run that reports what would be imported and the credit estimate. Show that to the user, then resend with `confirm: true`. If a CRM is connected, new records are created there too unless that sync is off.

### Enroll contacts in a campaign

```bash
GET https://api.gtmengine.ai/v1/campaigns?status=active
```

```bash
POST https://api.gtmengine.ai/v1/campaigns/{campaign_id}/enrollments

{
  "contactIds": ["<contact_id>"],
  "excludeActiveInOtherCampaigns": true
}
```

Up to 500 contacts per call. The campaign must be active, so enrolling starts real sends: confirm the list and the campaign with the user first. The response lists anyone skipped, with a reason.

### Read campaign results

```bash
GET https://api.gtmengine.ai/v1/campaigns/{campaign_id}/performance
```

Returns sends, unique opens, clicks, replies, bounces and unsubscribes, plus replies classified as positive, negative or out of office.

### Log an activity

```bash
POST https://api.gtmengine.ai/v1/activities

{
  "external_id": "webinar:2026-12:jane@acme.com",
  "interaction_type": "custom",
  "content": "Attended the December webinar and asked about pricing",
  "contact_ids": ["<contact_id>"]
}
```

`external_id` makes the call idempotent, so retries don't create duplicates.

### Webhooks

`POST /v1/webhook-endpoints` subscribes your endpoint to events such as `campaign.reply.received`, `opportunity.updated`, and `contact.created`.

- Requests are signed. Verify the signature before acting on an event ([guide](https://docs.gtmengine.ai/docs/api/webhooks)).
- Deliveries can repeat, so deduplicate on the `webhook-id` header.

## Rate Limits

Applied per organization. Over the limit returns `429` without a `Retry-After` header, so back off exponentially. The TypeScript SDK does this for you.

## Pricing

Free plan with one user and signup credits, then per-user plans. Prospect search, imports, and contact lookups use credits; `GET /v1/credits` returns the balance and rates. Current pricing: [gtmengine.ai/pricing](https://www.gtmengine.ai/pricing).

## When to Use

- Keeping CRM records, prospecting, and email campaigns in one system an agent can read and write
- Building an outbound list that excludes existing customers and contacts
- Enrolling a reviewed list in a campaign and reporting on replies
- Logging product or event activity against the right contact

If you already run a CRM and a separate sequencer you're happy with, their own APIs are the simpler path.

## Relevant Skills

- prospecting
- cold-email
- revops
