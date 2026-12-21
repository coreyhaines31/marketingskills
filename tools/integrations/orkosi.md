# Orkosi

Hosted platform that builds, deploys and hosts web apps and sites from plain-language tasks, and works on a website's search, social posts, blog, ads and e-mail. A remote MCP server, a REST API, a CLI and a Node.js library reach the same workspace.

Facts below were checked against the [OpenAPI file](https://orkosi.com/api/v1/public/openapi.json), the [API guide](https://orkosi.com/docs/public-api) and the [agent guide](https://orkosi.com/docs/ai-agents) on 2026-12-19.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://orkosi.com/api/v1/public`, JSON bodies; OpenAPI 3.1 at `https://orkosi.com/api/v1/public/openapi.json` |
| MCP | ✓ | Remote server (Streamable HTTP) at `https://orkosi.com/api/v1/public/mcp`, signed in with OAuth 2.1 or an API key header; nothing to install locally |
| CLI | ✓ | `@orkosi/cli` (Node.js 20+): products, deploys, logs, domains, tasks and credits |
| SDK | ✓ | `@orkosi/node` (Node.js 18+): one method per API route |

## Authentication

### Remote MCP

- **Server URL**: `https://orkosi.com/api/v1/public/mcp`
- **Auth**: OAuth 2.1 with PKCE and dynamic client registration. The first call answers `401` and the client opens the Orkosi sign-in in the browser; an account is free to create there.
- **Without OAuth**: the same address with the header `Authorization: Bearer <key>`, set in the client's settings.

```bash
claude mcp add --transport http orkosi https://orkosi.com/api/v1/public/mcp
codex mcp add orkosi --url https://orkosi.com/api/v1/public/mcp
codex mcp login orkosi
```

A client that keeps its servers in a JSON file takes this entry under `mcpServers`:

```json
{
  "mcpServers": {
    "orkosi": {
      "url": "https://orkosi.com/api/v1/public/mcp"
    }
  }
}
```

Cline needs the transport named: add `"type": "streamableHttp"` beside the `url`. The server answers POST only, so a client that opens it as an SSE stream gets `405`.

### REST API, CLI and SDK

- **Type**: Workspace API key (keys start with `ak_`)
- **Header**: `Authorization: Bearer $ORKOSI_API_KEY` (or `X-API-Key`)
- **Env var**: `ORKOSI_API_KEY`
- **Get key**: Integrations › API in the Orkosi app. The key is shown once and carries only the scopes ticked (`social:read`, `social:write`, `ads:read`, `ads:write`, `tasks:write` and others). Keep it in an env var or a secret manager, never in the repo or in a chat message.
- **Rate limits**: per plan; every keyed call carries `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`, and a `429` carries `Retry-After`.

## Common Agent Operations

### Check the key and the workspace

```bash
curl https://orkosi.com/api/v1/public/me \
  -H "Authorization: Bearer $ORKOSI_API_KEY"
```

Returns the workspace, the plan, the scopes of the key and the credit balance.

### Schedule a social post

```bash
curl https://orkosi.com/api/v1/public/social/accounts \
  -H "Authorization: Bearer $ORKOSI_API_KEY"

curl -X POST https://orkosi.com/api/v1/public/social/posts \
  -H "Authorization: Bearer $ORKOSI_API_KEY" -H "Content-Type: application/json" \
  -d '{ "content": "We open at 9 tomorrow.", "platforms": ["linkedin"], "scheduled_at": "2027-01-11T09:00:00Z" }'
```

- `platforms` takes the names `GET /social/platforms` answers. Without `scheduled_at`, `add_to_queue` or `publish_now` the post is a draft and nothing is public; `"publish_now": true` publishes in the same call.
- `GET /social/posts/{id}/metrics` and `GET /social/analytics` read the numbers afterwards.
- A person connects each social account once in the workspace; the API cannot sign in at a network.

### Draft a Meta ad campaign and read its numbers

```bash
curl -X POST https://orkosi.com/api/v1/public/ads/campaigns \
  -H "Authorization: Bearer $ORKOSI_API_KEY" -H "Content-Type: application/json" \
  -d '{ "name": "Spring offer", "objective": "OUTCOME_TRAFFIC", "daily_budget_cents": 1000 }'

curl "https://orkosi.com/api/v1/public/ads/campaigns/{id}/metrics?granularity=total" \
  -H "Authorization: Bearer $ORKOSI_API_KEY"
```

A campaign is created as a draft and spends nothing. `POST /ads/campaigns/{id}/publish` puts it live on Meta, where real spend starts; `POST /ads/campaigns/{id}/pause` stops it. Budgets are in cents of the ad account's currency. Meta is the only ad network the API covers.

### Read what is said about a brand

```bash
curl "https://orkosi.com/api/v1/public/radar/monitors/{id}/mentions?harmful=true" \
  -H "Authorization: Bearer $ORKOSI_API_KEY"
```

Mentions come from the web, Reddit, review sites, Hacker News, Bluesky and X, each with a sentiment and whether it is marked harmful. Nothing in the API answers a mention.

### Ask for work on a hosted site

```bash
curl -X POST https://orkosi.com/api/v1/public/tasks \
  -H "Authorization: Bearer $ORKOSI_API_KEY" -H "Content-Type: application/json" \
  -d '{ "product_id": "<id from GET /products>", "title": "Add a pricing page with three plans" }'

curl https://orkosi.com/api/v1/public/tasks/{id}/report \
  -H "Authorization: Bearer $ORKOSI_API_KEY"
```

`product_id` is the id `GET /products` answers. A task is built, checked and deployed by Orkosi and is charged in credits when it runs. `GET /products/{id}/analytics` reads visitors, visits and page views of the site.

### Run a free checker

```bash
curl https://orkosi.com/api/v1/public/tools

curl -X POST https://orkosi.com/api/v1/public/tools/meta-tag-checker/run \
  -H "Authorization: Bearer $ORKOSI_API_KEY" -H "Content-Type: application/json" \
  -d '{ "input": { "url": "https://example.com/" } }'
```

The catalogue needs no key and lists each tool with the JSON Schema of its input (UTM link builder, SERP snippet checker, FAQ schema generator, A/B test significance calculator and others). A run uses no credits.

### Typical MCP tool flow

1. `orkosi_whoami`: the workspace, the plan and the credit balance
2. `orkosi_get_seo_audit` and `orkosi_get_seo_keywords`: the last audit of a website and where it ranks; `orkosi_run_seo_audit` starts a new one
3. `orkosi_list_social_accounts`, then `orkosi_draft_social_post` or `orkosi_schedule_social_post`
4. `orkosi_draft_blog_article`, then `orkosi_publish_blog_article`
5. `orkosi_list_ad_campaigns`, `orkosi_create_ad_campaign`, `orkosi_pause_ad`
6. `orkosi_list_email_campaigns`, then `orkosi_send_email_campaign`

Search audits and e-mail campaigns have MCP tools and no paths of their own in the OpenAPI file.

## CLI

```bash
npm install -g @orkosi/cli
export ORKOSI_API_KEY="<your key>"

orkosi whoami
orkosi products list --json
orkosi tasks create my-app "Add a pricing page with three plans"
orkosi status my-app
orkosi deploy my-app --env production --yes
orkosi credits --json
```

`--json` prints the API answer as one JSON document. A command that changes hosting shows what will happen and asks first; `--yes` answers for a script.

## Node.js SDK

```bash
npm install @orkosi/node
```

```js
import Orkosi from '@orkosi/node';

const orkosi = new Orkosi(); // reads ORKOSI_API_KEY

await orkosi.social.createSocialPost({ content: 'We are live', platforms: ['linkedin'] });
```

## Notes for Agents

- Publishing is outward-facing. Through the MCP server, a tool that publishes, spends or deletes answers `needs_confirmation` with a `confirmation_id`: show the person what it says and call `orkosi_confirm_action` only after a clear yes. A proposal works once and expires after 10 minutes.
- An API key with `social:write` or `ads:write` acts without asking anyone, so send only what the user approved.
- Tasks, a published social post (per network), a search audit, an e-mail campaign and putting an ad campaign live use the workspace's credits; reading is free. Ad spend is paid to Meta by the ad account.
- A hosted product starts on a paid plan with a card entered in the app; `POST /products` answers `409 PRODUCT_PAID_START_IN_APP` when the plan has to be started there.
- When an account is not connected yet, `orkosi_get_connect_link` answers a link the person opens to sign in at the network. Never ask for a password, a token or a key.
- YouTube and connected Google apps are not reachable through the MCP server or the API.

## When to Use

- One connection for a site's hosting together with its search audit, social posts, blog, Meta ads and e-mail. A dedicated tool covers each of those jobs alone: a social scheduler such as Buffer, the Meta Ads API, an existing CMS, or an e-mail platform such as Resend.
- Scheduling posts or drafting Meta campaigns for a site hosted anywhere, with the person confirming each change that publishes or spends.

## Relevant Skills

- **social**: the calendar and the posts this schedules
- **seo-audit**: what to fix once the audit is read
- **ads**: campaign structure before a draft is created
- **emails**: the campaigns sent to the contact list
- **launch**: a new site and its announcement posts

## Links

- [Agent guide](https://orkosi.com/docs/ai-agents)
- [API guide](https://orkosi.com/docs/public-api)
- [MCP server repository](https://github.com/Orkosi/orkosi-mcp)
- [CLI repository](https://github.com/Orkosi/orkosi-cli)
- [Node.js library repository](https://github.com/Orkosi/orkosi-node)
