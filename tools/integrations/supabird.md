# SupaBird

Save drafts and schedule posts to X, LinkedIn, Threads, Bluesky, Instagram, TikTok and Facebook Pages through a REST API or a remote MCP server. An account is needed: SupaBird is a paid app with a free trial.

Facts below were checked against the [OpenAPI spec](https://api.supabird.io/v1/openapi.json), the [API docs](https://api.supabird.io/v1/docs) and the [MCP server docs](https://github.com/Farid18baku/supabird-mcp) on 2026-12-29.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.supabird.io/v1`, JSON bodies |
| MCP | ✓ | Remote server at `https://api.supabird.io/mcp` (Streamable HTTP, OAuth sign-in). Facebook Pages: use the API |
| CLI | - | Use the API or MCP |
| SDK | - | Plain HTTP |

## Authentication

- **API**: key as `Authorization: Bearer {api_key}` or `X-API-Key: {api_key}` (keys start with `sb_live_`)
- **Env var** (convention): `SUPABIRD_API_KEY`
- **Get key**: in SupaBird, **Profile → API**. The key is shown once; revoke it in the same place.
- **MCP**: no API key, the client opens a SupaBird sign-in page. Claude Code: `claude mcp add --transport http supabird https://api.supabird.io/mcp`, then authenticate in `/mcp`.
- **Errors**: `401` missing or invalid key, `402` the account needs a plan, a trial or credits.

## Common Agent Operations

### Check the key and list networks

```bash
GET https://api.supabird.io/v1/me
Authorization: Bearer $SUPABIRD_API_KEY

GET https://api.supabird.io/v1/socials
```

`socials` shows which networks are connected and ready. Networks are connected in the app, not through the API. A **social set** is one brand's group of accounts (`GET /v1/social-sets`); with several sets, writes need `social_set`.

### Save a draft

```bash
POST https://api.supabird.io/v1/drafts
Content-Type: application/json

{ "text": "We shipped scheduled exports today.", "networks": ["x", "linkedin"] }
```

Use `thread` (1-25 items) instead of `text` for a thread, and `platform_texts` for a different caption per network. A draft is not published.

### Schedule a post

```bash
POST https://api.supabird.io/v1/posts
Content-Type: application/json

{
  "text": "We shipped scheduled exports today.",
  "networks": ["x", "linkedin"],
  "scheduled_at": "2027-01-15T09:00:00Z"
}
```

- Send exactly one of `scheduled_at`, `next_slot: true` or `post_now: true`.
- `networks` defaults to X only: `x`, `linkedin`, `threads`, `bluesky`, `instagram`, `tiktok`, `facebook` or `all`.
- Media goes in `media_urls` (public images) or `media_ids` (from `POST /v1/media`). Instagram needs a file.
- TikTok needs a `tiktok` object with `privacy` and `music_consent: true`. Ask the user for the privacy level.
- Schedule an existing draft with `POST /v1/posts/{id}/schedule`.

### Check and cancel

```bash
GET https://api.supabird.io/v1/posts/scheduled
GET https://api.supabird.io/v1/posts/published
GET https://api.supabird.io/v1/posting-slots?days=7
DELETE https://api.supabird.io/v1/posts/{id}
```

`DELETE` unschedules a queued post and moves it back to Drafts.

### Read results

```bash
GET https://api.supabird.io/v1/analytics/overview
GET https://api.supabird.io/v1/reports/daily
```

Slow calls answer `202` with a `job_id`; poll `GET /v1/jobs/{job_id}` until `completed` or `failed`.

## Notes for Agents

- Publishing is outward-facing. Save a draft by default. Schedule or publish only after the user approves the text, networks and time.
- There is no idempotency key. After a timed-out create, check `posts/scheduled` and `posts/published` before retrying.
- Limits: 60 requests a minute per key, 20 of them writes. On `429`, wait for `Retry-After`.
- Idea generation and search calls use account credits; ask before making them.
- Errors come back as `{ "error": "...", "message": "..." }`.

## Relevant Skills

- **social**: what to post and when
- **launch**: launch-day posting across networks
