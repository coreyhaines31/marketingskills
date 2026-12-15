# SEO MCP

Open-source (MIT) MCP server that runs locally and connects an agent to Google Search Console, GA4, Bing Webmaster Tools, IndexNow, PageSpeed Insights, a robots-aware site crawler, and AI-search visibility checks.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No hosted API of its own; calls Google, Bing, IndexNow, PageSpeed, and Anthropic APIs on your behalf |
| MCP | ✓ | Local stdio server via `npx -y @cancelyoursaas/seo-mcp`; optional HTTP mode with bearer-token auth |
| CLI | - | The `seo-mcp` binary handles login, status, and `http` mode; SEO operations are exposed as MCP tools |
| SDK | ✓ | TypeScript library (`crawlSite`, `aiReadiness`, `searchAnalytics`, `googleAuthFromRefreshToken`, `bing`, `runAudit`) |

## Authentication

No licence key or product account is required. Tools that only read public pages (`crawl_site`, `scan_page`, `ai_readiness`, `page_speed`) and `status` work with no authentication. Data sources that belong to your own accounts use your own credentials, stored locally:

- **Type**: OAuth (Google), API keys (Bing, IndexNow, PageSpeed, Anthropic)
- **Storage**: `~/.config/seo-mcp/config.json` (file mode 600). Override the path with `SEO_MCP_CONFIG`
- **Google**: `npx @cancelyoursaas/seo-mcp login google` runs the OAuth flow. You supply your own OAuth desktop client (Google Cloud Console, with Search Console API, Analytics Data API, and Analytics Admin API enabled). Read-only scopes are requested (`webmasters.readonly`, `analytics.readonly`)
- **Bing**: `npx @cancelyoursaas/seo-mcp login bing <api-key>` (Bing Webmaster Tools → Settings → API access)
- **IndexNow**: `npx @cancelyoursaas/seo-mcp login indexnow <key>` (host the key file at `https://<site>/<key>.txt`)
- **PageSpeed**: `npx @cancelyoursaas/seo-mcp login pagespeed <key>` (optional; without it the shared free PageSpeed quota is used)
- **Anthropic**: `npx @cancelyoursaas/seo-mcp login anthropic <key>` (needed for `ai_visibility_check` and the written action plan in `seo_audit`)
- **Environment variables**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `BING_API_KEY`, `INDEXNOW_KEY`, `GOOGLE_API_KEY`, `ANTHROPIC_API_KEY` override or replace stored credentials
- **Check what is connected**: `npx @cancelyoursaas/seo-mcp status`

## Setup

Requires Node ≥ 22.18. Add the server to Claude Code:

```bash
claude mcp add seo -- npx -y @cancelyoursaas/seo-mcp
```

Or in an MCP client JSON config:

```json
{
  "mcpServers": {
    "seo": {
      "command": "npx",
      "args": ["-y", "@cancelyoursaas/seo-mcp"]
    }
  }
}
```

The server registers tools under the `seo` name. To run it over HTTP instead of stdio:

```bash
SEO_MCP_TOKEN=$(openssl rand -hex 24) npx @cancelyoursaas/seo-mcp http --port 3100
```

Clients then connect to `http://<host>:3100/` with `Authorization: Bearer $SEO_MCP_TOKEN`.

## Common Agent Operations

### Crawl a site and audit it

```text
crawl_site(url: "https://example.com", page_cap: 200)
seo_audit(url: "https://example.com")
```

`crawl_site` crawls a robots-aware site (default cap 200 pages, max 1000; pass `code` to list the pages behind one issue, `fresh: true` to skip the cache). `seo_audit` runs a read-only audit combining the crawl with any connected Google, GA4, and Bing data. It works with the crawl alone; connecting accounts adds data.

### Single-page checks

```text
scan_page(url: "https://example.com/page")
page_speed(url: "https://example.com/page", strategy: "mobile")
ai_readiness(url: "https://example.com", page_cap: 100)
```

`scan_page` checks on-page SEO signals for one URL. `page_speed` returns Core Web Vitals (`mobile` or `desktop`). `ai_readiness` returns a 0–100 score for how easily AI answer engines can read the site.

### Google Search Console

```text
google_list_sites()
google_search_performance(site: "sc-domain:example.com", dimensions: ["query"], days: 28)
google_inspect_url(site: "sc-domain:example.com", url: "https://example.com/page")
google_list_sitemaps(site: "sc-domain:example.com")
```

`google_search_performance` returns clicks, impressions, CTR, and average position. Dimensions can be up to three of `page`, `query`, `device`, `country`, `date`, `searchAppearance`; `days` defaults to 28 (max 480), `row_limit` defaults to 100 (max 5000), and `compare_previous: true` adds period-over-period deltas.

### Google Analytics 4

```text
google_find_properties(url: "https://example.com")
google_analytics_report(property: "properties/123456", dimensions: ["landingPage"], metrics: ["sessions", "engagementRate"], days: 28)
```

`google_find_properties` matches a URL to GA4 properties the connected account can read. `google_analytics_report` defaults to `landingPage` / `sessions, engagementRate`; use `sessionSource` as a dimension to see AI referrals.

### Bing Webmaster Tools and IndexNow

```text
bing_list_sites()
bing_search_performance(site: "https://example.com", view: "queries")
bing_url_info(site: "https://example.com", url: "https://example.com/page")
bing_crawl_health(site: "https://example.com")
bing_keyword_research(keyword: "project management")
bing_submit_urls(site: "https://example.com", urls: ["https://example.com/new-page"])
indexnow_submit(urls: ["https://example.com/new-page"])
```

`bing_submit_urls` accepts 1–500 URLs per call and counts against Bing's daily submission quota. `indexnow_submit` accepts up to 10,000 same-host URLs per call.

### AI visibility

```text
ai_visibility_check(site: "https://example.com", prompts: ["best project management tool for agencies"], brand_terms: ["Example"])
```

Asks an AI answer engine a set of prompts and reports mention rate, citation rate, and competitor domains. Requires an Anthropic API key; calls are billed by Anthropic, not by this server.

### Use as a library

```ts
import { crawlSite, aiReadiness, searchAnalytics, googleAuthFromRefreshToken, bing, runAudit } from "@cancelyoursaas/seo-mcp";

const crawl = await crawlSite("https://example.com");
const score = await aiReadiness("https://example.com");
```

## When to Use

- Own-site SEO audits that combine a crawl with Search Console, GA4, and Bing data
- Finding quick-win queries and pages from Google Search Console performance data
- Submitting new or updated URLs to Bing and IndexNow
- Checking AI-readiness and AI answer-engine mentions for a site
- Local, free tooling where data stays on the machine and credentials are the user's own

## Limits

- Google, GA4, Bing, IndexNow, and PageSpeed data require the user's own accounts and credentials; without them only crawl, scan, readiness, and page-speed checks work
- `ai_visibility_check` and the written plan in `seo_audit` require an Anthropic API key and spend Anthropic credits
- `bing_submit_urls` counts against the Bing daily quota; IndexNow only submits same-host URLs
- Google login uses your own OAuth desktop client; the server ships no shared client credentials
- Crawl defaults cap at 200 pages per call (max 1000) and respect robots.txt
- For raw first-party Google data without a local server, the Google Search Console integration guide covers direct API access

## Relevant Skills

- seo-audit
- ai-seo
- analytics
- site-architecture
- schema
- content-strategy
- programmatic-seo
- link-building

## Links

- Repository: https://github.com/CancelYourSaas/seo-mcp
- npm package: https://www.npmjs.com/package/@cancelyoursaas/seo-mcp
