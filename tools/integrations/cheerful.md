# Cheerful

Influencer outreach and gifting: creator search on Instagram, TikTok and YouTube, creator profiles, saved lists, outreach campaigns sent from the user's own mailbox, creator replies and tracked posts. Available as a hosted MCP server and a CLI. Both sign in through the browser with the user's own account.

Facts below were checked against the [MCP docs](https://www.cheerful.ai/docs/mcp), the [tools reference](https://www.cheerful.ai/docs/mcp/tools) and the [CLI docs](https://www.cheerful.ai/docs/cli) on 2026-12-27.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No public API keys are issued |
| MCP | ✓ | Hosted, remote HTTP at `https://mcp.cheerful.ai/mcp`, OAuth sign-in |
| CLI | ✓ | `@cheerful/cli` on npm, a native binary for macOS, Linux x64 and Windows x64 |
| SDK | - | |

## Authentication

- **Type**: browser sign-in (OAuth for the MCP server, a browser session for the CLI). There is no API key and nothing to store in an env var.
- The session carries the signed-in person's own permissions, including work their team shares with them, and nothing more.
- Unattended use (CI, cron, a runner with no browser) is not supported.

## Pricing

Creator search and launching a campaign spend credits. Every other MCP tool is free to call. Current plans: https://www.cheerful.ai/pricing.

## Common Agent Operations

### Connect the MCP server

```bash
# Claude Code
claude mcp add --transport http cheerful https://mcp.cheerful.ai/mcp
```

```json
{
  "mcpServers": {
    "cheerful": { "type": "http", "url": "https://mcp.cheerful.ai/mcp" }
  }
}
```

The client opens a Cheerful sign-in page in the browser. Guides for Claude, ChatGPT, Cursor, VS Code and Windsurf: https://www.cheerful.ai/docs/mcp/clients. Call `account_read` first: it is free and confirms which account is connected.

### Main MCP tools

| Tool | What it does | Cost |
|------|--------------|------|
| `creator_search` | Find creators by keyword with hard filters, from a natural-language brief, or similar to one handle | Credits |
| `creator_search_status` | Status of a running YouTube search | Free |
| `creator_profile` | Followers, engagement, bio, recent posts and a public email if one exists | Free |
| `list_read`, `save_creators_to_list` | Read saved creator lists; save creators to the user's own list | Free |
| `campaign_read`, `campaign_report` | Campaigns, their settings and sender mailboxes; sent, opened, replied and opted-in counts | Free |
| `campaign_content` | Posts tracked from creators who opted in to a campaign, with views, likes and comments | Free |
| `inbox_read` | Reply threads, paged by cursor | Free |
| `integration_status`, `account_read`, `billing_usage` | Connected integrations, account access, credit balance | Free |

Campaign tools are switched on per account and may be missing: `create_campaign_draft`, `update_campaign_draft`, `get_campaign_draft`, `campaign_add_creators`, `check_sending_mailboxes`, `preview_campaign_launch`. A campaign is sent only when the user clicks Confirm & send on the launch card that `preview_campaign_launch` shows. An agent cannot send from the conversation.

### Find creators and save a shortlist

```text
creator_search   {"action": "keyword", "platform": "instagram", "query": "vegan meal prep mom",
                  "location": "United States", "min_followers": 10000, "max_followers": 100000, "limit": 25}
save_creators_to_list   {"creators": [<rows from the search>], "platform": "instagram", "new_list_name": "Vegan meal prep"}
```

- `query` describes the person, not the product. No apostrophes in `query`.
- `location` takes full country names, never codes.
- `action: "smart"` takes about a minute and binds a location for fifteen countries only; use `keyword` with an explicit `location` elsewhere.
- Tell the user a search spends credits before running it. Do not re-run a search that is still running.

### Read what came back

```text
campaign_report   {"action": "campaign", "campaign_id": "<id>"}
inbox_read        {"action": "threads", "campaign_id": "<id>", "limit": 25}     # pass next_cursor back as cursor
campaign_content  {"campaign_id": "<id>", "sort": "most_viewed", "limit": 12}
```

### Use the CLI

```bash
npm install -g @cheerful/cli
cheerful auth login                       # browser sign-in, no key
cheerful auth whoami                      # which account am I?
cheerful campaigns list --pretty          # a table instead of JSON
cheerful inbox list --tab pending --limit 20
```

Output is JSON by default. Unlike the MCP server, the CLI is not read-only: it can launch campaigns and send email. Ask before running any command that writes.

## When to Use

- Building a creator shortlist for a brand on Instagram, TikTok or YouTube and saving it
- Checking how an outreach campaign is doing: sent, opened, replied, opted in
- Reading creator replies, and seeing which opted-in creators posted
- Drafting an outreach or gifting campaign for the user to preview and send themselves

## Limitations

- Most creators have no public email. A missing email is the normal case; emails are looked up when a creator is added to a campaign.
- `campaign_content` covers posts from creators who opted in to a campaign, not brand mentions from strangers.
- The MCP server does not reply to threads, edit a live campaign or connect an integration. Those happen in the web app.
- `creator_profile` needs the `platform` the handle was found on; handles collide across platforms.

## Relevant Skills

- **influencer-marketing**: finding, vetting and contacting creators
- **cold-email**: writing the outreach a campaign draft sends
- **social**: researching what creators in a niche post
