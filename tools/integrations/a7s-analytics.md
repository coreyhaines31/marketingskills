# A7s Analytics (A7s.ai)

Web analytics platform exposing human traffic, AI crawler and assistant activity, AI-referred human visitors, Google Search Console SEO radars, Cloudflare edge logs, and first-touch net payment revenue attribution through a read-only REST API and a remote Streamable HTTP MCP server.

Facts below were checked against the [API reference](https://a7s.ai/docs/api), [MCP server reference](https://a7s.ai/docs/mcp), and [plans and limits](https://a7s.ai/docs/plans-and-limits) on 2026-12-13.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | Read-only REST JSON API at `https://a7s.ai/api` (sites list, top metrics, time series, breakdowns, AI readers, realtime, revenue attribution, sessions, Google Search Console, Cloudflare edge logs) |
| MCP | ✓ | Remote Streamable HTTP server at `https://a7s.ai/mcp` (OAuth 2.1 or workspace API key; read-only `stats:read` by default, opt-in `site:write` and `intelligence:spend`) |
| CLI | - | Use plain HTTP (`curl`) or MCP |
| SDK | - | Use plain HTTP (`curl`) or MCP |

## Authentication

### Remote MCP

- **Server URL**: `https://a7s.ai/mcp`
- **Auth**: OAuth 2.1 sign-in (supported in Claude, ChatGPT, VS Code, Cursor, Codex, and Streamable HTTP clients) or a workspace API key via the `Authorization` header.

```bash
claude mcp add --transport http a7s-analytics https://a7s.ai/mcp
```

For headless or non-OAuth clients, supply the workspace key from an environment variable:

```bash
claude mcp add --transport http a7s-analytics https://a7s.ai/mcp \
  --header "Authorization: Bearer $A7S_API_KEY"
```

- **Permission scopes**:
  - `stats:read` (default): read-only stats, session quality, AI readers, revenue (when permitted), Search Console, Cloudflare edge, funnels, annotations, and read-only growth intelligence views (`0` credits).
  - `site:write` (opt-in): create annotations (`create_annotation`), funnels (`create_funnel`), update site context (`update_site_context`), save reports or keywords, and trigger zero-credit checks (`run_aeo_audit`, `submit_indexnow_urls`). `create_site` requires OAuth sign-in with `site:write` and site-creation permission (unavailable with API keys).
  - `intelligence:spend` (opt-in + daily credit cap): credit-billed SEO and AI research tools (`check_serp_and_aio`, `research_keywords`, `enrich_keywords_metrics`, `get_competitor_overview`, `get_backlinks_profile`, `run_ai_visibility_check`, `explore_ai_prompt`, `run_page_lighthouse`, `run_rank_check`), bounded by the workspace's daily MCP credit cap. Check `estimate_action_credits` and `get_credit_balance`, and confirm with the user before invoking write or credit-spending tools.

### REST API

- **Base URL**: `https://a7s.ai/api`
- **Type**: Bearer workspace API key (`a7s_...`)
- **Header**: `Authorization: Bearer $A7S_API_KEY`
- **Env var**: `A7S_API_KEY`
- **Get key**: **Settings -> API Keys** in the workspace (shown once; read-only across workspace sites)
- **Public dashboards & share links**: A site with a public dashboard can be queried without credentials by `site_id` (revenue stays hidden unless explicitly enabled by the owner). Share links accept `?share=a7s_share_...` or a bearer header, plus optional `X-Share-Password`.

## Common Agent Operations

All statistics endpoints return `{ "data": ..., "meta": ... }` where `meta` reports the resolved date range, timezone, `source` (`events` or `daily`), `dailyOnly`, `rawFrom`, and `hasRevenue`.

### List sites

```bash
curl -sS https://a7s.ai/api/sites \
  -H "Authorization: Bearer $A7S_API_KEY"
```

Returns each accessible site's `id` (for example `st_4f9k2m`), `domain`, `name`, `timezone`, and `workspaceId`.

### Headline human, AI, and revenue metrics

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/top?period=7d&compare=previous" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

Returns `visitors`, `pageviews`, `aiVisits`, `aiShare`, `aiReferredVisitors`, and `revenueUsd`, along with `previous` for the comparison period (`compare`: `previous`, `dow`, or `yoy`).

### Side-by-side human and AI time series

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/timeseries?period=30d&metric=pageviews&interval=day" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

- `metric`: `visitors` (default), `pageviews`, `events`, `aiReferredVisitors`, or `revenueUsd`
- `interval`: `hour` (up to 31 days), `day` (up to 1,100 days), `week`, or `month`

### Dimensional breakdown with lens and filters

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/breakdown?period=7d&dim=page&lens=ai&limit=20" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

- `lens`: `all` (default), `human`, or `ai`
- `dim`: `source`, `channel`, `campaign`, `utm_source`, `utm_medium`, `utm_content`, `utm_term`, `page`, `entry_page`, `exit_page`, `country`, `region`, `city`, `device`, `browser`, `browser_version`, `os`, `os_version`, `agent`, `event`, `prop_key`, `quality`
- `filter`: repeatable `dimension:operator:value` using `is`, `is_not`, `contains`, or `is_not_contains` (for example `filter=country:is:US&filter=page:contains:/docs`)
- `orderBy`: `visitors`, `pageviews`, or `aiVisits`; supports `limit` (1–1,000), `offset`, and `search`

### AI crawlers, fetchers, and browser agents

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/ai-readers?period=30d" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

Classifies automated clients as `ai_crawler`, `ai_fetch`, `ai_agent`, or `bot`, with visits, distinct pages read, and last-seen timestamp.

### Realtime activity

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/realtime" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

Returns active humans and AI clients in the last 5 minutes plus minute-by-minute counts over the last 30 minutes. Pass `period=realtime` to `breakdown` or `ai-readers` for the last 30 minutes by dimension or agent.

### First-touch net revenue attribution

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/revenue?period=month&by=channel" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

- `by`: `source` (default), `channel`, `page` (landing page), or `country`

### Session quality

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/sessions?period=30d&compare=dow" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

Returns human visits, views per visit, bounce rate, average visit duration in seconds, and optional scroll depth and active time on page.

### Google Search Console and SEO opportunity radars

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/gsc?period=30d&view=opportunities" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

- `view`: `summary` (default), `timeseries`, `queries`, `pages`, `countries`, `devices`, or `opportunities` (Striking Distance, AI Overview Risk, Content Decay, Keyword Cannibalization)
- Optional parameters: `limit`, `offset`, `search`, `page` (for `queries`), and `orderBy` (`clicks`, `impressions`, `ctr`, `position`)

### Cloudflare edge logs and non-JS AI crawlers

```bash
curl -sS "https://a7s.ai/api/sites/{site_id}/stats/cloudflare?period=30d&view=crawlers" \
  -H "Authorization: Bearer $A7S_API_KEY"
```

- `view`: `summary` (default), `timeseries`, `crawlers`, or `paths`
- When `view=paths`, pass `kind=ai_crawl`, `error_4xx`, or `error_5xx` (plus optional `limit`) to cross-check error paths against Search Console clicks

## MCP Tool Groups

The remote MCP server at `https://a7s.ai/mcp` exposes the same datasets and opt-in actions grouped by workflow:

- **Core traffic, AI readers & revenue** (`stats:read`): `list_sites`, `get_workspace_overview`, `get_top_stats`, `get_session_stats`, `get_timeseries`, `get_breakdown`, `get_ai_readers`, `get_realtime`, `get_revenue`
- **Search Console & SEO radars** (`stats:read`): `get_search_console_summary`, `get_search_queries`, `get_search_pages`, `get_seo_opportunities`
- **Cloudflare edge logs** (`stats:read`): `get_cloudflare_summary`, `get_cloudflare_ai_crawlers`, `get_cloudflare_edge_paths`
- **Setup, funnels & annotations**: read-only `get_install_status`, `list_funnels`, `get_funnel_report`, `list_annotations`; opt-in `site:write` for `create_funnel`, `create_annotation`, and OAuth-only `create_site`
- **Growth Intelligence**: read-only `get_credit_balance`, `estimate_action_credits`, `get_site_context`, `get_aeo_audit`, `get_ai_visibility_summary`, `get_rank_tracking`, `list_saved_keywords`, `list_reports`; opt-in `site:write` for `update_site_context`, `run_aeo_audit`, `submit_indexnow_urls`, `save_keywords`, `add_rank_keywords`, `save_report`; opt-in `intelligence:spend` for `check_serp_and_aio`, `research_keywords`, `enrich_keywords_metrics`, `get_competitor_overview`, `get_backlinks_profile`, `run_ai_visibility_check`, `explore_ai_prompt`, `run_page_lighthouse`, `run_rank_check`

Typical read-only MCP sequence: call `list_sites` first (does not count against monthly query quota) to resolve `siteId` and timezone, then `get_top_stats` and `get_session_stats` before drilling into `get_breakdown`, `get_ai_readers`, `get_revenue`, `get_seo_opportunities`, or `get_cloudflare_edge_paths`.

## When to Use

- Combined agent workflows that need human web traffic, AI crawler/fetcher/agent visits (`ai_crawler`, `ai_fetch`, `ai_agent`), AI-assistant-referred visitors (`aiReferredVisitors`), Cloudflare edge non-JS AI crawlers and `4xx`/`5xx` paths, Google Search Console SEO opportunity radars, and first-touch net payment revenue attribution (`revenueUsd`) through one read-only REST API or Remote Streamable HTTP MCP server.
- For standard web traffic reporting alone, GA4 or Plausible covers the job. For product analytics and session replay, PostHog, Mixpanel, or Amplitude fit better. For organic search metrics without joined traffic or revenue data, query Google Search Console directly.

## Rate Limits and Plan Boundaries

### Rate limits and error handling

- **Per API key / OAuth grant**: 60 requests per 10 seconds and 600 requests per hour (shared between the REST API and MCP server).
- **Per client IP**: 600 requests per minute; `breakdown` queries with `search` are limited to 60 requests per minute.
- **Row and timeout caps**: up to 1,000 rows per `breakdown` or `revenue` response, up to 500 rows for `ai-readers`, and a 15-second query timeout (`504 query_timeout`).
- **Strict validation**: unknown query parameters return `400` rather than being ignored; `429` responses include `Retry-After`.

### Plan and integration boundaries

Checked against the [plans and limits](https://a7s.ai/docs/plans-and-limits) page on 2026-12-13:

- **Monthly API/MCP query allowance** (excluding `list_sites` and setup tools other than `get_funnel_report`): Free includes 100 queries/month (30-day raw event retention), Indie includes 1,000/month (365-day raw retention), and Pro scales from 10,000 to 500,000/month (unlimited raw retention). Daily totals are kept on all plans, while filters, campaign breakdowns, and hourly intervals require raw events (`meta.dailyOnly: false`).
- **Payment revenue connectors** (Stripe, Creem, Waffo, Dodo Payments): require an Indie or Pro plan with a connected provider.
- **Google Search Console endpoints**: require Search Console connected to the site (Free: 30 days and top 5 radar items; Indie and Pro: 16-month backfill and uncapped radars).
- **Cloudflare edge archiving endpoints**: require a Pro plan with Cloudflare connected.
- **Credit-billed Growth Intelligence MCP tools**: require `intelligence:spend` enabled and available workspace credits.

## Relevant Skills

- `analytics`
- `attribution`
- `ai-seo`
- `seo-audit`
- `conversion-tracking`
- `revops`

## Links

- [API reference](https://a7s.ai/docs/api)
- [MCP server reference](https://a7s.ai/docs/mcp)
- [Plans and limits](https://a7s.ai/docs/plans-and-limits)
- [Website](https://a7s.ai)
