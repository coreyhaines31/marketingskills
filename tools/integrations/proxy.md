# Proxy

Competitor ad research for AI agents: live public ads from the Meta Ad Library, Google Ads Transparency Center, LinkedIn Ad Library and TikTok's EU ad repository, plus organic TikTok and Instagram videos, with image and video analysis. Ads are fetched from the libraries when asked, not from a stored archive. Reported spend, CPM, CPC and conversions are not returned.

Facts below were checked against [llms.txt](https://useproxy.dev/llms.txt), [auth.md](https://useproxy.dev/auth.md), [pricing.md](https://useproxy.dev/pricing.md), the [MCP manifest](https://useproxy.dev/.well-known/mcp.json) and the [OpenAPI spec](https://useproxy.dev/openapi.json) on 2026-12-22.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No REST API for ad data; the ad tools are MCP tools |
| MCP | ✓ | Hosted server at `https://mcp.useproxy.dev/mcp` (Streamable HTTP, OAuth 2.0); works on every plan, Free included |
| CLI | - | Not available |
| SDK | - | Not available |

## Authentication

- **Type**: OAuth 2.0 authorization code with PKCE (S256) and open dynamic client registration. There are no API keys; the user signs in once in the browser
- **Headless agents**: the agent link flow below returns a `proxy_...` Bearer token after the user opens one URL on any device. Keep it in a secret manager or an env var such as `PROXY_TOKEN` (a convention, not a name Proxy reads)
- **Account needed**: a Proxy account; the Free plan needs no card. Proxy never needs your own ad accounts

## MCP Server Setup

### Claude Code

```bash
claude mcp add --transport http proxy 'https://mcp.useproxy.dev/mcp'
```

Then run `/mcp` and sign in.

### Codex

```bash
codex mcp add proxy --url 'https://mcp.useproxy.dev/mcp'
```

### Cursor

```json
{
  "mcpServers": {
    "proxy": { "url": "https://mcp.useproxy.dev/mcp" }
  }
}
```

### Claude (claude.ai, desktop, mobile)

Customize → Connectors → Add custom connector, name it Proxy, paste `https://mcp.useproxy.dev/mcp`, then sign in.

### ChatGPT

Settings → Apps & Connectors → Create, paste `https://mcp.useproxy.dev/mcp`, then sign in.

Any other client that supports remote MCP over Streamable HTTP with OAuth can use the same URL.

### Headless (agent link)

1. `POST https://mcp.useproxy.dev/agent/link` with optional JSON `{"client_name": "<your agent>"}`.
2. Send the user the returned `verification_uri_complete`. Keep `device_code` private.
3. Every `interval` seconds, `POST` to the returned `token_endpoint` with `{"device_code": "..."}`. `authorization_pending` means keep waiting; `expired_token` means start again (links last 15 minutes).
4. After sign-in the response carries `access_token` and `mcp_url`, once. Configure the MCP client for `mcp_url` with `Authorization: Bearer <access_token>`.

The token does not expire; revoking one goes through Proxy support.

### Test without an account

`GET https://mcp.useproxy.dev/sandbox` needs no auth and returns fixture ad data, not live ads.

Check the connection with the free `get_credit_balance` tool before any paid call.

## Common Agent Operations

| Job | Tools | Cost |
|-----|-------|------|
| Find a brand's advertiser | `get_meta_platform_id`, `get_google_platform_id` | 0.5 credit |
| Find competitors | `search_competitors` (name, domain or market description) | 1 credit |
| A brand's ads | `get_meta_ads` (page ID or brand name), `get_google_ads` (advertiser ID or domain), `search_linkedin_ads`, `search_tiktok_ads` | 1 credit per 10 ads, at least 1 per brand |
| Ads by topic, no brand | `search_meta_ads_by_keyword`, `search_linkedin_ads` with `keyword` | 1 credit per 10 ads |
| One ad in full | `get_google_ad_details` (variations, targeting), `get_linkedin_ad_details` (targeting, impressions), `get_tiktok_ad_details` (landing page, targeting) | 0.5 credit |
| Analyze a creative | `analyze_ad_image`, `analyze_ad_video` | 1 credit, 2 credits |
| Organic references | `search_organic_videos` (TikTok and Instagram, by keyword or hashtag), `get_creator_videos` (one account's posts) | 1 credit per 10 videos |
| Cross-platform summary | `get_competitive_brief` | 1 credit |
| Download creatives | `get_ad_media` (direct image and video links) | Paid plans only |
| Credits left | `get_credit_balance` | Free |

Filtered Meta scans (minimum running days, active only, image only) cost at least 2 credits. Re-running `get_meta_ads` or `get_google_ads` for a brand reports what changed since the last fetch, so the same call works as a weekly check.

Example, a competitor's long-running video ads:

```
Using Proxy, pull the Meta video ads Ritual has run for at least 30 days, analyze the three longest-running ones, and list each opening line with a link to the ad.
```

Example, one market across platforms:

```
Using Proxy, find five competitors of linear.app, then show what each is running on Google and LinkedIn, with links to each ad.
```

`tools/list` on the MCP endpoint returns the current input schema for every tool.

## Rate Limits and Pricing

- Usage is metered in daily credits with no rollover and no overage billing; when credits run out, tools say so.
- Free: 20 credits a day, no card. Pro: $25 a month (50 a day). Pro 2x: $50 (100 a day). Pro 5x: $100 (250 a day). Pro has a 7-day trial; a card is required.
- Free excludes deep analysis (timestamped transcripts, scene breakdowns), creative downloads and estimated Meta spend.
- Check [pricing.md](https://useproxy.dev/pricing.md) for current prices.

## Tradeoffs

- Public ad library data only: no reported spend, CPM, CPC, conversions or private ads. Paid plans add an estimated Meta spend range, which is an estimate. Running time is an observation, not proof that an ad works.
- Live fetches, not an archive: no saved boards or collections. Google results may come from a cache up to 24 hours old.
- TikTok ads are EU-delivered only and searched by the exact registered advertiser name (often the legal company name), with no topic search.
- No access to your own ad accounts; for those use [Meta Ads](meta-ads.md), [Google Ads](google-ads.md), [LinkedIn Ads](linkedin-ads.md) or [TikTok Ads](tiktok-ads.md).
- Other routes to the same jobs: the free [Meta Ad Library](https://www.facebook.com/ads/library/) and [Google Ads Transparency Center](https://adstransparency.google.com/) for single lookups, [Adspy](adspy.md) for stored Meta and Google ads with saved collections, and [ScrapeCreators](scrapecreators.md) for raw ad library and social data over an API.

## Relevant Skills

- **competitor-profiling**: a competitor's live ads across four ad libraries
- **reverse-engineer-marketing**: what a brand runs, keeps running and changes
- **ad-creative**: hooks and formats from real ads before writing a brief

## Resources

- Docs: https://useproxy.dev/docs
- Agent auth guide: https://useproxy.dev/auth.md
- llms.txt: https://useproxy.dev/llms.txt
- MCP server card: https://mcp.useproxy.dev/mcp/server-card
