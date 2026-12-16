# hiCreator

Creator discovery and vetting data for Instagram, TikTok, YouTube and X: natural-language creator search, lookalike search, creator and video details, recent posts, public business email lookup, reverse lookup by email, and audience and fake-follower reports. Available as a remote MCP server and a REST API, billed in credits.

Facts below were checked against the [API docs](https://hicreator.ai/api-docs) and the [MCP setup guide](https://hicreator.ai/skills) on 2026-12-02.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://app.hicreator.ai/api/openapi/v1`, POST with JSON body |
| MCP | ✓ | Remote Streamable HTTP at `https://mcp.hicreator.ai/mcp` |
| CLI | - | |
| SDK | - | Plain HTTP |

## Authentication

- **Type**: Bearer token, `Authorization: Bearer <key>` (keys start with `hc_`)
- **Env var** (convention): `HICREATOR_API_KEY`
- **Get key**: create one at [app.hicreator.ai](https://app.hicreator.ai/dashboard?settings=api-keys)
- Keep the key in the client's local config. Don't paste it into a chat.

## Pricing

Work is metered in credits. Current plans: https://hicreator.ai/pricing. Per-call costs are listed per endpoint in the [API docs](https://hicreator.ai/api-docs). Failed requests and unused search slots are refunded.

## Common Agent Operations

### Connect the MCP server

```bash
# Claude Code
claude mcp add --transport http hicreator https://mcp.hicreator.ai/mcp \
  --header "Authorization: Bearer $HICREATOR_API_KEY"
```

```json
{
  "mcpServers": {
    "hicreator": {
      "url": "https://mcp.hicreator.ai/mcp",
      "headers": { "Authorization": "Bearer ${HICREATOR_API_KEY}" }
    }
  }
}
```

Other clients: Streamable HTTP transport, the same URL and header. Re-list tools after connecting; parameters change with server updates.

### Main MCP tools

| Tool | What it does | Credits |
|------|--------------|---------|
| `search_creators_ai` | Creators matching a plain-language brief, with country, follower, view and language filters | 0.5 per returned creator (2 on X); `emailOnly` adds 4 |
| `find_similar_creators` | Creators similar to a handle or profile URL | same as search |
| `get_creator_detail` | Profile metrics for one creator | 0.1 |
| `get_creator_recent_posts` | A recent sample of one creator's posts | 0.1 |
| `get_video_detail` | Metrics for one video (not X) | 0.1 |
| `find_creator_email` | Public business email listed on a profile or linked page | 0.5, charged when none is found |
| `find_creators_by_email` | Stored creator profiles that match one email | 1 per matched email |
| `create_audience_analysis`, `create_fake_follower_check`, `get_creator_report` | Start an audience or fake-follower report (fake followers: not X), then poll it | 40 / 30 per report; reusing an existing report is free |
| Folder tools (`create_creator_folder`, `add_creators_to_folder`, `set_creator_folder_sharing`, `export_creator_folder` and others) | Save, share and export shortlists in the user's account | |


### Call the REST API directly

#### Find creators from a brief

```bash
POST https://app.hicreator.ai/api/openapi/v1/creators/ai-search
Authorization: Bearer $HICREATOR_API_KEY
{"platform": "instagram", "query": "Home cooking creators sharing simple, healthy recipes",
 "limit": 40, "filters": {"regions": ["US"], "minFollowers": 50000, "maxFollowers": 500000, "emailOnly": false}}
```

#### Find creators similar to one you already work with

```bash
POST https://app.hicreator.ai/api/openapi/v1/creators/similar
{"platform": "instagram", "target_account": "@example_creator", "limit": 40}
```

#### Vet a shortlisted creator

```bash
POST .../creators/detail            {"profile_url": "<profile url>"}
POST .../creators/recent-posts      {"profile_url": "<profile url>"}
POST .../creators/email             {"profile_url": "<profile url>"}   # public business email, if listed
POST .../creators/fake-follower-check {"profile_url": "<profile url>"}  # async, returns a job ID
POST .../creators/audience-analysis {"profile_url": "<profile url>"}    # async, returns a job ID
GET  .../reports/<JOB_ID>?type=audience_analysis                       # poll about every 5 seconds
```

Fake-follower checks and video details cover Instagram, TikTok and YouTube, not X. Everything else covers all four platforms.

## When to Use

- Building a first creator list from a written brief, across several platforms at once
- Finding more creators like one that already performed well
- Vetting a shortlist: audience countries and ages, fake followers, recent posts
- Getting a creator's public business email before outreach

## Limitations

- Emails are public business emails listed on profiles or linked pages. A lookup can return none.
- Audience and fake-follower data are estimates from the platform's public data.
- Folder tools change the user's hiCreator account (create, rename, delete, add or remove creators, share by link). Ask before running them. No tool sends email.

## Relevant Skills

- **influencer-marketing**: finding, vetting and contacting creators
- **customer-research**: checking which creators an audience follows
- **social**: researching what creators in a niche post
