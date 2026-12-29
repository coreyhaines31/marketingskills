# BacklinkGPT

Use BacklinkGPT to compare links a workspace won with changes in Google Search Console traffic on the pages those links point to. This workflow needs a BacklinkGPT workspace with recorded wins and a connected Search Console property.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST at `https://backlinkgpt.com/api/v1` with a workspace API key |
| MCP | ✓ | Streamable HTTP with OAuth, including a separate read-only reporting endpoint |
| CLI | - | |
| SDK | - | |

## Connect for reporting

Add `https://backlinkgpt.com/api/mcp-reports` as a remote MCP server. For Claude Code, run the following command and then open `/mcp` to authenticate.

```bash
claude mcp add --transport http backlinkgpt-reports https://backlinkgpt.com/api/mcp-reports
```

Sign in with BacklinkGPT and select the workspace for the site being analyzed. Use OAuth with `mcp:read`. This endpoint rejects API keys and grants with write or credit permissions. It reads stored data and cannot send messages or run paid research.

## Compare won links with search performance

1. Call `list_backlinks` with `{"view":"won","sinceDays":30}`. Use `totalCount` for the number of wins. Pass each `nextCursor` as `cursor` until the list ends. Keep the linking URL (`urlFrom`), target URL (`urlTo`) and win date (`wonAt`). A crawler discovery alone does not count as a win.
2. Call `list_search_console_link_impacts` with `{}`. Page through results with `cursor`. Compare the target page, referring domain and go-live date against the wins. A recorded win date can differ from the date a link went live. Flag ambiguous matches and avoid counting the same page's traffic twice when several links overlap.
3. For each match, report clicks, impressions and average position before and after the link went live. Use the per-day changes for unequal windows. Label `partial` results as provisional. For `low_volume`, report totals and omit percentages. If the list is empty, check the response's `note` for a missing connection or sync.
4. Check `list_backlinks` with `{"view":"lost"}` separately. An `unreachable` status means the page could not be read. It does not establish a loss.

A traffic change after a placement does not establish causation. Include relevant page edits, seasonality and other links in the interpretation. Omit deal contacts from reports unless needed.

## REST alternative

For a workspace that already uses an API key, supply it through the local secret manager as `BACKLINKGPT_API_KEY`. These requests only read saved data.

```bash
curl -fsS -H "x-api-key: ${BACKLINKGPT_API_KEY}" \
  'https://backlinkgpt.com/api/v1/backlinks?view=won&sinceDays=30'
curl -fsS -H "x-api-key: ${BACKLINKGPT_API_KEY}" \
  'https://backlinkgpt.com/api/v1/search-console/link-impacts'
```

Workspace API keys and the full MCP endpoint (`https://backlinkgpt.com/api/mcp`) allow broader operations, including editing records, sending outreach and spending credits. Keep keys out of chat and use the reporting endpoint when read-only access is sufficient.

[Connection guide](https://backlinkgpt.com/docs/mcp-server) · [API reference](https://backlinkgpt.com/api/v1/docs)
