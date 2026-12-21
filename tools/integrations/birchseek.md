# BirchSeek

Hosted MCP server for SEO articles that go through four approval gates. A run picks a keyword (from keyword research or the site's Search Console queries at positions 11 to 30), reads the pages that rank for it, writes a brief and a draft, checks every factual claim against a page it fetched, and publishes to the site's own CMS or as a GitHub pull request. Hosted only, on paid plans.

Facts below were checked against the [MCP docs](https://birchseek.com/docs/mcp/) on 2026-12-21.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | Use the MCP server; publishing can also go to a signed webhook |
| MCP | ✓ | Hosted Streamable HTTP at `https://api.birchseek.com/v1/mcp`; HTTP with SSE at `https://api.birchseek.com/v1/mcp/sse` |
| CLI | - | Use the MCP server |
| SDK | - | Use the MCP server |

The server is in the official MCP Registry as `com.birchseek/birchseek`. A copy without the two AI image tools is at `https://api.birchseek.com/v1/mcp/no-ai-images`.

## Authentication

- **OAuth** (people at the keyboard): add the server URL; the client opens BirchSeek in the browser to sign in and pick scopes. Access tokens last one hour and the client refreshes them.
- **API token** (scripts, CI, scheduled jobs): Settings, Account, API tokens. The secret starts with `bsk_mcp_` and is shown once. Send it as `Authorization: Bearer $BIRCHSEEK_MCP_TOKEN`. There is no query-string fallback.
- **Env var** (convention): `BIRCHSEEK_MCP_TOKEN`

| Scope | Grants |
|-------|--------|
| `projects:read` | Projects, connectors, internal links, calendar |
| `projects:write` | Create, configure and delete projects, connectors, links, reports |
| `pipeline:read` | Runs, articles, scores, claims |
| `pipeline:write` | Start, retry and cancel runs; keyword research; edit drafts; resolve claims |
| `approve` | Approve and reject the topic, brief and draft gates |
| `publish` | Publish and reschedule articles |
| `team` | Team members and invites |

A new token has `publish` and `team` off. A token without `publish` can take an article to the publish gate and no further, which keeps a person in charge of what goes live.

## MCP Setup

```bash
# Claude Code (OAuth: run /mcp afterwards and sign in)
claude mcp add --transport http birchseek https://api.birchseek.com/v1/mcp

# Claude Code with a token
claude mcp add --transport http birchseek https://api.birchseek.com/v1/mcp \
  --header "Authorization: Bearer $BIRCHSEEK_MCP_TOKEN"
```

```toml
# Codex (~/.codex/config.toml), token
[mcp_servers.birchseek]
url = "https://api.birchseek.com/v1/mcp"
bearer_token_env_var = "BIRCHSEEK_MCP_TOKEN"
```

```json
// Cursor (~/.cursor/mcp.json)
{
  "mcpServers": {
    "birchseek": { "url": "https://api.birchseek.com/v1/mcp" }
  }
}
```

Check the connection: ask the agent to list your BirchSeek projects (`list_projects`).

## Common Agent Operations

### Find topics

| Tool | Scope | Does |
|------|-------|------|
| `get_project` | `projects:read` | Readiness: connectors, internal links, context documents, credits |
| `research_keywords` | `pipeline:write` | Start keyword discovery (3 credits) |
| `list_opportunities` | `pipeline:read` | Ranked keyword opportunities |
| `query_search_console` | `projects:read` | Live Search Console rows by query, page, country, device or date |

### Run an article through the gates

1. `start_pipeline_run` with an opportunity, a topic, or nothing. It takes an optional `reference_url` (a page whose structure and tone the brief follows) and `instructions` (2,000 characters at most, this run only).
2. Poll `get_pipeline_run` and do what its `next_action.kind` says: `wait`, `approve_gate`, `resolve_claims`, `edit_draft`, `retry_run`, `blocked` or `done`.
3. Resolve the four gates by name with `approve_gate` or `reject_gate`:

| Gate | Payload | Rejecting |
|------|---------|-----------|
| `topic_approval` | `{opportunity_id}` | cancels the run |
| `brief_approval` | `{}`, or `{section_plan, meta_options}` to edit | re-runs research with your note |
| `draft_review` | `{}` | re-runs drafting with your note |
| `publish_approval` | `{connector_id, publish_date?, slug_override?}` | cancels the run |

`draft_review` and `publish_approval` refuse until the content score is 70 or higher, the SEO score is 80 or higher, and there are no critical SEO issues or unresolved claims. `next_action` lists the failing checks before you try.

### Fix a draft below the bar

```text
get_article_claims   -> every claim, its source and its verification state
resolve_claim        -> cut a claim or replace its source
regenerate_section   -> rewrite one section (1 credit)
update_article_body  -> replace the body; returns fresh scores
```

### Publish

`publish_article` needs the `publish` scope and a connector whose status is `ok` (`test_connector` checks it). Connectors: GitHub pull request, WordPress, Ghost, Webflow, Shopify, Wix, Notion, GoHighLevel, HubSpot, Contentful, Strapi, Shopware, BigCommerce, Odoo, Drupal, Umbraco, a hosted blog, or a signed webhook (`get_webhook_contract` shows what a receiver must implement). A `publish_date` in the future schedules the publish.

### Score content you wrote elsewhere

`check_seo_score` scores pasted HTML or Markdown (200 a day, no credits). `suggest_headlines` returns five title options (50 a day, no credits).

## Example Prompts (with the MCP server connected)

- "Find the Search Console queries where we rank 11 to 30 and start a run for the best one. Stop at the draft gate."
- "Show me every unresolved claim in the draft and fix or cut each one."
- "Publish the approved article as a pull request to our blog repo next Tuesday."

## Other Ways to Do This

- **By hand**: pull positions 11 to 30 from Search Console (see [google-search-console.md](google-search-console.md)), check the ranking pages, and write and source the article yourself.
- **[the-seo-agent](the-seo-agent.md)**: site audits, Search Console opportunities and drafts, with a REST API and a GitHub Action.
- **[airops](airops.md)**: flow-based content workflows you build yourself.

## Rate Limits and Plans

- 600 tool calls an hour per token; 4 concurrent sessions per token.
- Active runs at the same time: 2, 4 or 8 by plan. 5 keyword research runs per project a day.
- Credits: an article costs 28, a refresh 8, keyword research 3. Plans: Solo $79, Business $139, Agency $499 a month (half price billed yearly) with 1,000, 3,000 or 10,000 credits a month. Paid plans only. See [pricing](https://birchseek.com/pricing/).

## When to Use

- Writing SEO articles from Search Console queries that sit on page 2 or 3
- Content where each claim must carry a checked source
- An agent that drafts and a person who approves before anything goes live
- Publishing to the site's own CMS or as a pull request to a static site repo

## Relevant Skills

- content-strategy
- seo-audit
- ai-seo
- programmatic-seo

## Links

- [MCP server docs](https://birchseek.com/docs/mcp/)
- [Safe agentic publishing](https://birchseek.com/docs/safe-agentic-publishing/)
- [Credits](https://birchseek.com/docs/credits/)
