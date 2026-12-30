# BulkPublish

Draft, schedule, and publish social posts, route scheduled posts through team approval, and read analytics and inbox conversations through a REST API or a hosted MCP server.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://app.bulkpublish.com/api`, JSON bodies |
| MCP | ✓ | Hosted server at `https://mcp.bulkpublish.com/mcp`, OAuth sign-in |
| CLI | ✓ | [Homebrew CLI](https://github.com/azeemkafridi/homebrew-bulkpublish) |
| SDK | ✓ | [Node.js](https://www.npmjs.com/package/bulkpublish), [Python](https://pypi.org/project/bulkpublish/) |

## Authentication

- **MCP**: OAuth sign-in. During sign-in, the BulkPublish page asks the user to enter an API key once; the MCP client receives and stores a token, which the user can revoke.
- **REST API**: `Authorization: Bearer $BULKPUBLISH_API_KEY`. Create keys in the [developer dashboard](https://app.bulkpublish.com/developer). Keys are full access or read-only.
- Store keys in environment variables or a secret manager, never in the repository or in an MCP config file.

## Setup

Connect the social accounts in the BulkPublish dashboard first.

Claude Code:

```bash
claude mcp add --transport http bulkpublish https://mcp.bulkpublish.com/mcp
```

Authenticate when prompted or through `/mcp`. Other clients that use `mcpServers`:

```json
{
  "mcpServers": {
    "bulkpublish": {
      "url": "https://mcp.bulkpublish.com/mcp"
    }
  }
}
```

## Common Agent Operations

### List connected accounts

```bash
curl -sS https://app.bulkpublish.com/api/channels \
  -H "Authorization: Bearer $BULKPUBLISH_API_KEY"
```

MCP: `list_channels`. Use the channel IDs and platforms returned by this call.

### Save a draft

```bash
curl -sS -X POST https://app.bulkpublish.com/api/posts \
  -H "Authorization: Bearer $BULKPUBLISH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Our weekly product update is available.",
    "channels": [{"channelId": 123, "platform": "linkedin"}],
    "status": "draft"
  }'
```

Replace `123` and `linkedin` with a channel from the previous call. Omitting `status` also creates a draft.

MCP: `create_post`. Optional parameters include `mediaFileIds` (from `upload_media`) and `platformContent` for per-platform text, for example `{"x": "Short version", "linkedin": "Longer version"}`.

### Schedule a post for team approval

```bash
curl -sS -X POST https://app.bulkpublish.com/api/posts \
  -H "Authorization: Bearer $BULKPUBLISH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Our weekly product update is available.",
    "channels": [{"channelId": 123, "platform": "linkedin"}],
    "status": "scheduled",
    "scheduledAt": "2027-01-08T09:00:00-05:00",
    "timezone": "America/New_York",
    "requestApproval": true
  }'
```

`approvalStatus` is separate from `status`. A post whose approval status is `pending` or `rejected` does not publish. Approval is requested automatically for roles that cannot publish. A draft ignores `requestApproval`.

MCP review flow:

1. `list_posts` with `approvalStatus: "pending"` and `order: "asc"`.
2. `get_post` and show the user the text, media, accounts, and time.
3. If the user is an owner, admin, or approver and approves it, call `approve_post` with `ifUnmodifiedSince` set to the `updatedAt` value shown. A 409 response means the post changed; reload it.
4. To reject, call `reject_post` with a `reason` and the same `ifUnmodifiedSince` value.

An approved post publishes at its scheduled time. If that time passed less than 15 minutes earlier, it publishes immediately. If it passed longer ago, the default is to approve it and return it to `draft`, unless `publishWhenApproved` was set or the approval call specifies different late behavior.

### Check, edit, or publish a post

```bash
curl -sS https://app.bulkpublish.com/api/posts/456 \
  -H "Authorization: Bearer $BULKPUBLISH_API_KEY"
```

- List and read: MCP `list_posts`, `get_post`. For failed posts, call `list_posts` with `status: "failed"` or `status: "partial"`; `get_post` shows each destination's status and error.
- Edit: MCP `update_post`; REST `PATCH /api/posts/{id}`.
- Publish now, only after the user approves the content and destination accounts: MCP `publish_post`; REST `POST /api/posts/{id}/publish`.
- Delete from BulkPublish: MCP `delete_post`; REST `DELETE /api/posts/{id}`.

### Read analytics

MCP: `get_analytics` for a summary over a date range, `get_post_metrics` for one post, and `get_best_times` for suggested posting times.

REST: `GET /api/analytics/summary`, `GET /api/analytics/engagement`, and `GET /api/posts/{id}/metrics`. See the API reference for query parameters.

### Read and answer conversations

The Inbox (direct messages, reviews, comment threads, and mentions) is available on Pro, Business, and Agency plans.

- MCP `list_conversations` with `status: "open"`, then `get_conversation`.
- REST: `GET /api/inbox/conversations` and `GET /api/inbox/conversations/{id}/messages`.
- `reply_to_conversation` sends a reply. Show the exact text and recipient and get the user's confirmation before sending; sent replies cannot be unsent.
- `list_post_comments` reads comments on a post.

## Notes for Agents

- Scheduled posts publish automatically at their scheduled time. Confirm the text, accounts, and user's time zone before scheduling.
- Use a draft while the user is still reviewing content. Ask for confirmation before publishing, retrying, deleting, or sending replies.
- The hosted server cannot read local files by path. Use `upload_media` for a public URL, or `create_media_upload` and `finalize_media_upload` for a local file.
- Other connected-account schedulers cover basic drafting and scheduling; see `tools/REGISTRY.md`. Users can also draft and publish directly on each social network.

## Official Documentation

- [BulkPublish MCP server](https://www.bulkpublish.com/integrations/mcp-server/)
- [BulkPublish API reference](https://app.bulkpublish.com/docs)
- [OpenAPI specification](https://app.bulkpublish.com/openapi.json)
