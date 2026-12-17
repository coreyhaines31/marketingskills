# TimeToPost

Schedule posts for connected accounts, check delivery per account, and see which posts generated tracked signups or payments.

## Capabilities

| Interface | Available | Notes |
|---|---|---|
| API | Yes | REST at `https://api.timetopost.co` with a bearer token |
| MCP | Yes | Streamable HTTP with browser OAuth, including a separate read-only endpoint |
| CLI | Yes | The `timetopost` CLI supports browser login and account lookup |
| SDK | — | No dedicated SDK required for these operations |

## Authentication

Connect the intended social profiles in the TimeToPost dashboard. For Claude Code, register the hosted server and complete OAuth in the browser.

```bash
claude mcp add --transport http timetopost https://api.timetopost.co/mcp
```

For planning only, use `https://api.timetopost.co/mcp/planning` instead. It exposes a smaller set of read tools. The checks and attribution examples below use the full endpoint.

For REST, create a token in **Settings → Apps & API**. Supply it as `TIMETOPOST_TOKEN` through a local secret manager. Keep tokens out of prompts and source control. Check the returned workspace and `canPublish` before any write.

```bash
curl -fsS -H "Authorization: Bearer ${TIMETOPOST_TOKEN:?}" \
  https://api.timetopost.co/api/auth/me
```

## Plan a post for a specific profile

These are MCP tool calls written as pseudocode. Start with read operations.

```js
whoami({})
list_integrations({})
list_posts({ status: "scheduled" })
get_optimal_times({ platform: "bluesky" })
```

Stop if the workspace differs from the one requested. Match the connected provider and handle, then copy its `id` from `list_integrations` into `accountIds`. A profile ID and an integration ID are different. If several profiles match, resolve the ambiguity before writing.

Use the engagement history and sample size to propose a time. If history is sparse, ask for a preferred window. Check the proposed caption without saving it.

```js
check_post({
  accountIds: ["<integration-id>"],
  content: "The public archive now lets you filter releases by month."
})
```

## Save a draft or schedule once

Review any warnings first. Choose one operation. For a requested draft, omit `scheduledAt`.

```js
schedule_post({
  accountIds: ["<integration-id>"],
  content: "The public archive now lets you filter releases by month."
})
```

For direct scheduling, obtain permission for the final copy, target and time, and confirm `canPublish` is true. Add `scheduledAt` to that same call with a future ISO 8601 timestamp and explicit offset. This queues a real publication. Calling `schedule_post` twice creates separate posts. If a draft already exists, use the dashboard to schedule that draft.

## Check delivery and attribution

```js
get_post({ postId: "<post-id>" })
reach_list_posts({ range: "7d", limit: 20 })
reach_get_post({ post_id: "<published-post-id>" })
```

- **Delivery.** After the scheduled time, check the status and destination URLs. For `PARTIAL`, inspect each target before retrying. Resending to all accounts can duplicate successful posts.
- **Attribution.** Reach requires Pro or Growth. Use a published post with a tracked link to compare clicks, signups and payments. A null funnel means tracking data is absent. Leave these values unknown. If `counting` is true, label the result provisional.
- **Permissions.** A `403` on scheduling can indicate a read-only or draft-only credential. Stop and report the missing scope. A `locked` Reach response indicates a plan limit.

## Documentation

- [MCP tools and authentication](https://timetopost.co/docs/mcp/)
- [REST endpoints](https://timetopost.co/docs/api/)
- [Read-only endpoint and available tools](https://timetopost.co/codex/)
- [Reach metrics and platform limitations](https://timetopost.co/features/reach/)
