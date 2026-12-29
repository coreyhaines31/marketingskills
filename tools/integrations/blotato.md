# Blotato

Social media scheduling and publishing to X, Instagram, Facebook, TikTok, LinkedIn, Pinterest, Bluesky, Threads, YouTube, Slack, Discord, Google Business Profile and Telegram from one API or MCP server. On Instagram and Facebook it also replies to comments and direct messages and runs comment-to-DM automations. It reads per-post analytics for the posts it published, and renders images and videos from templates.

Facts below were checked against the [agent API reference](https://help.blotato.com/start-with-an-ai-agent/llm), the [REST API reference](https://help.blotato.com/rest-api-reference/publish-post) and the [MCP tools reference](https://help.blotato.com/start-with-an-ai-agent/mcp/tools) on 2026-12-28.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://backend.blotato.com/v2`, JSON bodies |
| MCP | ✓ | Official remote server at `https://mcp.blotato.com/mcp` (Streamable HTTP), signed in with OAuth or the `blotato-api-key` header; 36 tools |
| CLI | - | Plain HTTP |
| SDK | - | Plain HTTP |

## Authentication

- **Type**: API key header: `blotato-api-key: {api_key}`
- **Env var** (convention): `BLOTATO_API_KEY`
- **Get key**: Settings > API in the Blotato web app (`https://my.blotato.com/settings/api`). MCP clients can sign in with OAuth instead of a key.
- **Access**: the API and MCP server need a Blotato account; the 7-day free trial and every paid plan include them (see https://www.blotato.com/pricing).
- **Rate limits**: per route. Creating a post, posting a comment, sending a message and changing an automation are 30 a minute; reading posts, analytics, comments, messages and automations is 60 a minute per route. A refused call answers 429.

## Common Agent Operations

### List connected accounts

```bash
GET https://backend.blotato.com/v2/users/me/accounts?platform=instagram
blotato-api-key: $BLOTATO_API_KEY
```

Returns `items[].id` to use as `accountId`. Facebook Pages, LinkedIn Pages, Slack and Discord channels and Google Business Profile locations need a second lookup:

```bash
GET https://backend.blotato.com/v2/users/me/accounts/{accountId}/subaccounts
```

An empty list is a successful call with no accounts connected.

### Publish now, or schedule a post

```bash
POST https://backend.blotato.com/v2/posts
blotato-api-key: $BLOTATO_API_KEY
Content-Type: application/json

{
  "post": {
    "accountId": "98434",
    "content": { "platform": "twitter", "text": "Registration for our workshop opens today.", "mediaUrls": [] },
    "target": { "targetType": "twitter" }
  },
  "scheduledTime": "2030-06-15T15:00:00Z"
}
```

- Returns `postSubmissionId`. Leave out `scheduledTime` to publish now, or pass `"useNextFreeSlot": true` to take the next slot in the account's posting schedule (not both).
- `scheduledTime` and `useNextFreeSlot` sit beside `post`, not inside it. Times are UTC.
- `content.platform` and `target.targetType` must match. Facebook and LinkedIn Pages take `target.pageId`; Pinterest takes a `boardId`.
- `mediaUrls` takes public image or video URLs. A local file goes through `POST /v2/media/uploads` first, which returns a signed upload URL and the `publicUrl` to use.

### Check the result

```bash
GET https://backend.blotato.com/v2/posts/{postSubmissionId}
```

`status` is `in-progress`, `scheduled`, `published` (with `publicUrl`) or `failed` (with `errorMessage`). Wait at least 10 seconds between checks.

### Edit or cancel a scheduled post

```bash
GET    https://backend.blotato.com/v2/schedules?limit=10
PATCH  https://backend.blotato.com/v2/schedules/{id}
DELETE https://backend.blotato.com/v2/schedules/{id}
```

### Reply to a comment (Instagram and Facebook)

```bash
GET  https://backend.blotato.com/v2/comments?postId={postId}&limit=50
POST https://backend.blotato.com/v2/comments
Content-Type: application/json

{ "postId": "{postId}", "parentCommentId": "{commentId}", "text": "Thanks for your question. Registration closes on October 10." }
```

The parent must be a top-level comment on the same post. Poll `GET /v2/comments/{id}` until `status` is `posted` or `failed`.

### Reply to a direct message (Instagram and Facebook Pages)

```bash
GET  https://backend.blotato.com/v2/conversations?accountId={accountId}&platform=instagram&limit=50
GET  https://backend.blotato.com/v2/messages?conversationId={conversationId}&limit=50
POST https://backend.blotato.com/v2/messages
Content-Type: application/json

{ "accountId": "98434", "recipientId": "1784000000", "text": "Thanks for asking. Registration closes on October 10.", "target": { "targetType": "instagram" } }
```

Messages go to people who already have a conversation with the account. A new message starts as `queued`; poll `GET /v2/messages/{id}` until `sent` or `failed`.

### Send a DM to everyone who comments a keyword

```bash
POST https://backend.blotato.com/v2/dm-automations
Content-Type: application/json

{
  "accountId": "98434",
  "platform": "instagram",
  "target": { "targetType": "instagram" },
  "name": "Send the guide link",
  "triggers": [{ "type": "comment-received", "keywords": ["guide"], "postId": null }],
  "dmMessage": "Here is the guide you asked for.",
  "buttons": [{ "type": "url", "title": "Open the guide", "url": "https://example.com/guide" }],
  "isActive": false
}
```

The automation is saved inactive until `PATCH /v2/dm-automations/{id}` sends `{ "patch": { "isActive": true } }`. `GET /v2/dm-automations/{id}/runs`, `/logs` and `/analytics` show what it sent.

### Read analytics

```bash
GET https://backend.blotato.com/v2/analytics?platform=instagram&sortBy=views_count&limit=10
GET https://backend.blotato.com/v2/posts/{id}/analytics
```

The first ranks published posts; the second returns one post's `metrics` and their `history`. Counts are returned as strings. The post `id` here is not the `postSubmissionId`.

### Render an image or video from a template

```bash
GET  https://backend.blotato.com/v2/videos/templates?fields=id,name,description,inputs
POST https://backend.blotato.com/v2/videos/from-templates
GET  https://backend.blotato.com/v2/videos/creations/{id}
```

Poll the creation at least 15 seconds apart until `item.status` is `done`, then pass the finished media URLs to a post. Rendering uses Blotato credits.

## Notes for Agents

- Publishing is outward-facing: a post goes out at once without `scheduledTime`, and scheduled posts publish on their own. Publish or schedule only what the user approved. Save the `postSubmissionId`; an unclear result is not a reason to post again.
- Over MCP, call `blotato_list_accounts` first, then `blotato_create_post` and `blotato_get_post_status`. MCP tool arguments are flat (`accountId`, `platform`, `text`, `scheduledTime`), unlike the nested REST body.
- Analytics cover only posts published through Blotato, not posts made directly on the platform.
- Activating a DM automation on another account when every DM slot is in use adds a paid DM slot ($9 a month, charged prorated at once). Confirm before activating.
- Docs: [Publish Post](https://help.blotato.com/rest-api-reference/publish-post), [Scheduled posts](https://help.blotato.com/rest-api-reference/schedules), [Comments](https://help.blotato.com/rest-api-reference/comments), [Messages](https://help.blotato.com/rest-api-reference/messages), [DM automations](https://help.blotato.com/rest-api-reference/dm-automations), [Analytics](https://help.blotato.com/rest-api-reference/analytics), [Rate limits](https://help.blotato.com/api-and-mcp-concepts/rate-limits), [MCP setup](https://help.blotato.com/start-with-an-ai-agent/mcp/setup).

## Relevant Skills

- **social**: the calendar and the posts this publishes
- **launch**: announcement posts across platforms on one date
- **video**: producing the videos it publishes
