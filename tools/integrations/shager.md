# Shager

Hosted social media management platform with a REST API, MCP server and CLI for drafting, scheduling and measuring posts across several networks.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST with an OpenAPI description; workspaces, accounts, media, posts, approvals, comments, analytics, webhooks |
| MCP | ✓ | Remote server over Streamable HTTP, OAuth or API key |
| CLI | ✓ | `@shagerai/cli` |
| SDK | - | Use the OpenAPI description to generate a client |

**Networks open to every account:** YouTube, X, LinkedIn personal profiles, TikTok, Bluesky, Telegram channels, Mastodon, Pinterest business accounts, Tumblr.

**Waiting for the network's approval (early access only):** Facebook, Instagram, Threads, Google Business Profile, LinkedIn company Pages. Check the connected accounts before planning a campaign around these.

## Authentication

- **Type**: API key, or OAuth 2.1 for MCP clients
- **Header**: `Authorization: Bearer {api_key}`
- **Env var**: `SHAGER_API_KEY`
- **Get key**: https://app.shager.ai/dashboard/agents
- **Scopes**: `read`, `write`, `publish`. Publishing is off by default. Without it, an agent can prepare drafts but can't schedule them.

MCP server: `https://app.shager.ai/api/mcp`

## CLI

```bash
# Sign in
npx @shagerai/cli login

# List the available tools
npx @shagerai/cli tools

# Show the inputs of one tool
npx @shagerai/cli help create_post
```

## Common Agent Operations

Successful responses are wrapped in `data`. Errors return `error.code` and `error.message`. Send an `Idempotency-Key` header when creating a post, so a retry does not create it twice.

### Check access and list workspaces

```bash
GET https://app.shager.ai/api/v1/me

GET https://app.shager.ai/api/v1/structure
```

### List connected accounts

```bash
GET https://app.shager.ai/api/v1/workspaces/{workspace_id}/channels
```

### Add media from a public URL

```bash
POST https://app.shager.ai/api/v1/workspaces/{workspace_id}/media

{
  "url": "https://example.com/launch.mp4"
}
```

### Validate a post without saving it

```bash
POST https://app.shager.ai/api/v1/workspaces/{workspace_id}/posts/validate

{
  "channel_ids": ["{channel_id}"],
  "caption": "Our spring menu is here."
}
```

### Create a draft

Without `schedule_at`, the post is saved as a draft and the response lists anything that needs fixing.

```bash
POST https://app.shager.ai/api/v1/workspaces/{workspace_id}/posts

{
  "channel_ids": ["{linkedin_channel_id}", "{x_channel_id}"],
  "caption": "Our spring menu is here. Which dish would you try first?",
  "media_ids": ["{media_id}"],
  "per_channel": [
    {
      "channel_id": "{x_channel_id}",
      "caption": "The spring menu is here. What are you trying first?"
    }
  ]
}
```

TikTok accounts also need `tiktok_privacy` in `per_channel`. Pinterest accounts need `pinterest_board_id`. The valid values come from the accounts list.

### Schedule a draft

Requires the `publish` scope. Schedule only what the user asked to publish.

```bash
POST https://app.shager.ai/api/v1/workspaces/{workspace_id}/posts/{post_id}/schedule

{
  "schedule_at": "2027-03-01T09:00:00+02:00"
}
```

A `needs_confirmation` response includes a page where a person approves the send. This applies to sends that reach more than 10 accounts or are due within the hour. Repeat the request after they approve.

### Check the result for each account

```bash
GET https://app.shager.ai/api/v1/workspaces/{workspace_id}/posts/{post_id}
```

### Get analytics

```bash
GET https://app.shager.ai/api/v1/workspaces/{workspace_id}/analytics?from=2027-03-01&to=2027-03-31
```

Metrics depend on what each network reports. LinkedIn personal profiles return no post metrics, only clicks on tracked links.

## When to Use

- Adapting one post to several networks and scheduling it from an agent
- Preparing drafts that a person or client approves before they go out
- Checking which posts and accounts performed best in a period
- Reading and answering comments on networks that allow it

Not a fit for self-hosting, competitor tracking, hashtag analytics or WhatsApp.

## Rate Limits

- 120 requests per minute per API key
- A `429` response includes `Retry-After`

## Relevant Skills

- social
- content-strategy
- launch

## Docs

- Agent guide: https://shager.ai/en/agents
- OpenAPI: https://app.shager.ai/api/v1/openapi.json
- MCP server: https://github.com/shagerai/shager-mcp
