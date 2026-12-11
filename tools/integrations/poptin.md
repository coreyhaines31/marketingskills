# Poptin

Hosted popups, embedded forms, audience segments, and email campaigns for websites and online stores.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST API at `https://api.popt.in/v1` |
| MCP | ✓ | Hosted Streamable HTTP at `https://mcp.popt.in/mcp` |
| CLI | — | Use the MCP client or REST API directly |
| SDK | — | See the REST API reference |

## Authentication

- **MCP:** Use the client’s browser OAuth flow and select the intended Poptin account. Do not configure a static bearer token for the MCP endpoint.
- **REST API:** Create an account-scoped key in Poptin’s API settings and keep it in the `POPTIN_API_KEY` environment variable or a secret manager. REST calls to `https://api.popt.in/v1` use it as a Bearer token; the MCP endpoint uses OAuth instead. See the [authentication guide](https://developers.poptin.com/docs/authentication).

## MCP setup

In a client that supports remote MCP, add `https://mcp.popt.in/mcp`. For Claude Code, register the remote connection directly:

```sh
claude mcp add --transport http --scope user poptin https://mcp.popt.in/mcp
```

Open `/mcp` to authorize. For a first read-only check, ask: “Show the popups and embedded forms in the connected account. Include the domain and make no changes.” Confirm the account and domain before continuing.

## Common agent operations

### Compare visitor-to-subscriber performance

Ask for views and form submissions for the same domain, UTC date range, and device group. Report both counts and the submission rate. Treat a low-volume result as directional and keep popup variants separate where the data allows.

The REST API also exposes a read-only list with aggregate metrics. This example uses an illustrative inclusive UTC range:

```sh
curl --fail-with-body --silent --show-error --get \
  --url https://api.popt.in/v1/poptins \
  --header "Authorization: Bearer ${POPTIN_API_KEY:?Set POPTIN_API_KEY in your environment}" \
  --data-urlencode stat_from=2026-07-01 \
  --data-urlencode stat_to=2026-07-31 \
  --data-urlencode type=popup \
  --data-urlencode per_page=20
```

Paginate before ranking the full account and check `refresh_status` and `last_updated_at` before comparing results. See [List poptins](https://developers.poptin.com/reference/listpoptins).

### Prepare a follow-up campaign without sending

1. Find the relevant signup popup or form. Compare submissions by source or domain before picking the audience.
2. Ask the assistant to preview segment conditions and the eligible audience count. Use subscribed contacts only and exclude unsubscribed, bounced, or otherwise suppressed contacts. Do not create the segment until the user approves the conditions.
3. Create a campaign draft for the approved segment. Return the subject, sender, segment and draft ID for review. Do not send, schedule, or change a live popup without explicit approval.

This workflow is useful when signup capture metrics and campaign preparation both need to come from the same Poptin account.

## Documentation

- [Poptin MCP](https://developers.poptin.com/docs/mcp)
- [Poptin REST API](https://developers.poptin.com/docs/getting-started)
- [Client setup examples](https://github.com/Poptin-LTD/Poptin-MCP/blob/main/docs/clients.md)
