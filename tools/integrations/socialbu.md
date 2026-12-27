# SocialBu

Draft, schedule, and publish posts to Facebook Pages, Instagram, Threads, X, LinkedIn (profiles and Pages), TikTok, YouTube, Pinterest, Google Business Profile, Reddit, Bluesky, and Mastodon. The same connection also reads and answers comments, messages, and reviews in a social inbox, and collects public posts that match keywords, so an agent can handle replies and monitoring as well as the calendar.

Facts below were checked against the [OpenAPI file](https://socialbu.com/openapi.yaml), the [API docs](https://socialbu.com/developers/docs), and the [CLI repository](https://github.com/socialbu/socialbu-cli) on 2026-12-28.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://socialbu.com/api/v1`, JSON bodies |
| MCP | ✓ | Official remote server at `https://socialbu.com/mcp`, signed in with OAuth |
| CLI | ✓ | Official [`socialbu`](https://github.com/socialbu/socialbu-cli) CLI for accounts, posts, media, and analytics (no inbox or listening) |
| SDK | - | Plain HTTP |

## Authentication

- **MCP**: OAuth sign-in. Claude Code: `claude mcp add --transport http socialbu https://socialbu.com/mcp`, then authenticate in `/mcp`. Codex: `codex mcp add socialbu --url https://socialbu.com/mcp`, then `codex mcp login socialbu`.
- **API and CLI**: Bearer token: `Authorization: Bearer {api_token}`. The user copies it from **Settings > Developers & API**. API tokens do not work on the MCP server, and MCP tokens do not work on the API.
- **Env var**: `SOCIALBU_API_KEY` (the CLI reads it)
- **Plan limits**: MCP sign-in works on the Free plan, which allows 3 accounts and 10 posts in total. API tokens and listening need a paid plan; the inbox and teammate approval need Growth or higher.
- **Rate limit**: 320 API requests per minute

## Common Agent Operations

### List connected accounts

```bash
GET https://socialbu.com/api/v1/accounts
Authorization: Bearer $SOCIALBU_API_KEY
```

MCP: `list_accounts`. CLI: `socialbu account list --json`. Use the numeric account IDs when posting.

### Create a draft, or schedule a post

```bash
POST https://socialbu.com/api/v1/posts
Content-Type: application/json

{
  "accounts": [123, 456],
  "content": "We shipped scheduled exports today.",
  "publish_at": "2027-01-12 14:00:00",
  "require_future": true,
  "draft": true
}
```

- `publish_at` is UTC in `YYYY-MM-DD HH:MM:SS`. A past time publishes now unless `require_future` is `true`, which refuses it instead.
- Leave out `draft` to schedule the post. `"force_unapproved": true` saves it for a teammate to approve first.
- `queue_ids` adds the post to publishing queues instead of a fixed time.
- `GET /posts/supported-options?account_ids=123,456` lists the network options each account takes (titles, boards, privacy, first comments, and so on) for the `options` object.

MCP: `create_post`, one account per call, with `post_type` set to `draft`, `awaiting_approval`, or `scheduled` (the default). CLI: `socialbu post create --accounts 123 --content "..." --publish-at "2027-01-12 14:00:00" --draft`.

### Attach an image or video

```bash
POST https://socialbu.com/api/v1/upload_media_by_url
{ "url": "https://example.com/launch.mp4" }
```

Returns an `upload_token`. Pass it in the post as `"existing_attachments": [{ "upload_token": "..." }]`. Over MCP, pass public file URLs in `media_urls`.

### Review, change, or publish what is waiting

```bash
GET    https://socialbu.com/api/v1/posts?type=awaiting_approval   # or scheduled, draft, published
PATCH  https://socialbu.com/api/v1/posts/{post_id}
POST   https://socialbu.com/api/v1/posts/{post_id}/publish        # publish now
DELETE https://socialbu.com/api/v1/posts/{post_id}
```

### Answer comments, messages, and reviews (MCP)

1. `list_inboxes`, then `list_inbox_conversations` with `status: "open"` or `unread_only: true`
2. `get_inbox_conversation` and `list_inbox_items` for the full thread and its `available_actions`
3. `perform_inbox_action` with one of those actions, after the user approves the reply text
4. `get_inbox_item` to confirm it was sent. Replies are asynchronous, so never resend one that is still pending.

### Find people discussing a topic (MCP)

1. `list_listen_sources` for the networks available and how each one reads a query
2. `create_listen_stream` with a `name`, `query` list, and `sources`
3. `get_listen_stream` for collection state, then `list_listen_items` for matching posts, authors, and links. A new stream is empty until its first collection finishes.

### See which posts worked

```bash
GET https://socialbu.com/api/v1/insights/posts/top_posts?start=2026-12-01&end=2026-12-28&metrics=engagements
```

MCP: `get_top_posts`. Metrics differ by network, and a post without a count is missing data, not zero.

### Get notified when a post goes out

```bash
POST https://socialbu.com/api/v1/webhooks
{ "url": "https://example.com/hooks/socialbu", "events": ["post.published", "post.failed"] }
```

Deliveries are signed with HMAC-SHA256 in `X-SocialBu-Signature`.

## Notes for Agents

- Publishing and inbox replies are outward-facing. Save a draft until the user approves the text, accounts, and time.
- Ask for the user's time zone before scheduling, then convert to UTC.
- One account can hold only one scheduled post at a given time. Space posts to the same account.
- An account that is disconnected must be reconnected by the user before it can publish.

## Relevant Skills

- **social**: the calendar, replies, and listening loop this runs
- **launch**: launch-day posts across networks
- **customer-research**: public posts collected by a listening stream
