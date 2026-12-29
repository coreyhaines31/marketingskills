# HypeDesk

Database of places to list or launch a product (launchpads, startup and AI directories, review sites, communities, newsletters, subreddits, awesome lists), with each place's submission form and rules, plus a submission tracker, through a hosted MCP server and a small keyless API.

Facts below were checked against the live server, the [agent setup page](https://hypedesk.io/agents.md) and the [API notes](https://hypedesk.io/check#api) on 2026-12-24.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | Keyless `GET https://hypedesk.io/api/check`: is a directory alive, what link it gives, free or paid. Read-only |
| MCP | ✓ | Hosted Streamable HTTP server at `https://hypedesk.io/mcp`, OAuth sign-in; search, full records and tracking need a paid plan |
| CLI | - | Not available |
| SDK | - | Not available |

235 of the 1,166 platform records are also public as Markdown, without an account (see below).

## Authentication

- **API and public records**: none
- **MCP**: OAuth 2.1 with automatic client registration. There is no API key, so a person has to sign in once per client.
- **Access**: `get_launch_platforms_access` works on any account and returns the plan and today's remaining searches and details.

## MCP Server Setup

### Claude Code

```bash
claude mcp add --transport http hypedesk https://hypedesk.io/mcp
```

Run `/mcp` to sign in.

### Codex

```bash
codex mcp add hypedesk --url https://hypedesk.io/mcp
codex mcp login hypedesk
```

### Cursor

`~/.cursor/mcp.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "hypedesk": {
      "url": "https://hypedesk.io/mcp"
    }
  }
}
```

Other clients: [hypedesk.io/agents.md](https://hypedesk.io/agents.md).

## Common Agent Operations

### Check a list of directories (no account)

Useful for cleaning up a directory list found in a blog post before spending time on it. Up to 20 domains a call; repeat the parameter.

```bash
curl -sS "https://hypedesk.io/api/check?domain=betalist.com&domain=uneed.best"
```

```json
{
  "results": [
    { "domain": "betalist.com", "status": "alive", "in_hypedesk": true, "name": "BetaList",
      "type": "launchpad", "link": "redirect", "pricing": "paid", "quality": 8,
      "checked_on": "2026-12-14", "record": "https://hypedesk.io/platforms/betalist.com" }
  ]
}
```

(One of the two results shown.)

### Read a public record (no account)

The index lists the open records. Each one has pricing, the link type and the page it was read on, badge rules and, when captured, the submission form field by field.

```bash
curl -sS https://hypedesk.io/platforms.md
curl -sS https://hypedesk.io/platforms/betalist.com.md
```

A record that isn't open returns 404 with a note.

### Shortlist places for a product (MCP)

`search_launch_platforms` returns up to 10 summaries per call, with a `next_cursor` for the next page. This finds developer directories with a free listing, a followed link, no badge and DR 40 or higher:

```json
{
  "name": "search_launch_platforms",
  "arguments": {
    "niches": ["devtools"],
    "free_only": true,
    "link_types": ["dofollow"],
    "backlink_required": ["none"],
    "min_dr": 40
  }
}
```

Other filters: `types`, `pricing`, `language`, `region`, `min_quality`, `has_mcp`, `query`, `added_since`, `sort`. `get_launch_platform_filters` lists the valid values.

### Get the submission form before writing copy (MCP)

```json
{ "name": "get_launch_platform", "arguments": { "domain": "betalist.com" } }
```

Returns the submit URL, whether an account and manual review are involved, and, when captured, every form field with its type, required flag, character limit and options. Write the copy to those limits, then let the user review it.

### Newsletters, subreddits and awesome lists (MCP)

| Tool | Filters worth knowing | Full record |
|------|-----------------------|-------------|
| `search_newsletters` | `niches`, `min_audience`, `routes` (`form`, `email`, `reply`), `cadences` | `get_newsletter` |
| `search_subreddits` | `project_kinds`, `platforms`, `routes` (`main_feed`, `flair`, `specific_day`, `thread`, `feedback_only`) | `get_subreddit` |
| `search_awesome_lists` | `niches`, `stacks`, `accepts` (`open_source`, `free`, `freemium`, `paid`), `min_stars` | `get_awesome_list` |

### Track submissions (MCP)

`add_project` creates the product and returns its id. `add_tracking` then takes 1-50 entries per call:

```json
{
  "name": "add_tracking",
  "arguments": {
    "items": [
      {
        "project_id": "p_...",
        "place_kind": "platform",
        "place_ref": "saashub.com",
        "status": "submitted",
        "next_action": "Check whether the listing is live",
        "next_action_on": "2027-01-15"
      }
    ]
  }
}
```

Move an entry on with `update_tracking` (by entry id). `get_tracking_overview` returns what is overdue, due today and due in the next 7 days.

## How to Read the Output

- `link_type` (`link` in the API): `redirect` means the link goes through the platform's own redirect; `conditional` means it is followed only under a condition, given in the full record.
- `pricing: "freemium"` means a free listing exists next to paid options. The free one may need a badge, so check `backlink_required`.
- `ahrefs_dr` is Ahrefs Domain Rating on the day it was read, not live.
- `quality` (1-10) is HypeDesk's own score. The full record gives the reason.
- API `status`: `alive`, `removed`, `rejected` (with a `reason`), `researching`, or `unchecked_*` for a site HypeDesk hasn't reviewed, based on a quick live look. `rejected` can mean dead or parked, but also out of scope, so read the `reason`.

## Constraints

- It doesn't submit, post, vote or pay. The user, or the agent in the user's own browser session with their approval, fills in the form.
- MCP searches and full records count against a daily quota; opening the same platform again on the same day is free.
- OAuth only, so unattended runs need a client that is already signed in.
- Domains the API doesn't know are saved for HypeDesk's own research. Don't send private or unreleased domains.
- Forms, prices and link policies change. Compare the record with the live page before submitting or paying.

## When to Use

- Building a directory shortlist by niche, price, link type, badge rule and DR
- Writing listing copy to each form's real fields and character limits
- Finding newsletters, subreddits and awesome lists that accept a product, with their rules
- Keeping one record of submissions and follow-up dates

## When Not to Use

- Checking whether a live listing links to you: read the page's HTML or use a backlink checker
- Backlink profiles, keyword or traffic data: use Ahrefs, Semrush or Search Console
- A short, one-off round of submissions: the catalog and tracker template in the **directory-submissions** skill may be enough

## Relevant Skills

- **directory-submissions**: shortlist directories, read form limits, track listings
- **launch**: choose launchpads and plan the order
- **community-marketing**: check subreddit rules before posting

## Links

- [Setup for each client](https://hypedesk.io/agents.md)
- [Directory checker and API](https://hypedesk.io/check)
- [Public platform records](https://hypedesk.io/platforms.md)
- [Access and plans](https://hypedesk.io/platforms/access.md)
