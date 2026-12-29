# HasData

Web data APIs for search and AI visibility work: the live Google results page for a keyword from a given city (with its AI Overview), Google AI Mode answers, and the answers ChatGPT and Gemini give to a prompt together with the web sources they cite. Also returns any public page as HTML, text or markdown.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, JSON responses |
| MCP | ✓ | Hosted server `https://mcp.hasdata.com/mcp` with OAuth sign-in. Each client connection gets its own API key |
| CLI | - | |
| SDK | - | |

Full API reference: https://docs.hasdata.com

## Authentication

- **Type**: API Key
- **Header**: `x-api-key: YOUR_API_KEY`
- **Get key**: https://app.hasdata.com
- **Env var**: `HASDATA_API_KEY`
- **Base URL**: `https://api.hasdata.com`

## Core Operations

### Google results for a keyword, from a given city

```bash
GET https://api.hasdata.com/scrape/google/serp?q=emergency+plumber&location=Austin,Texas,United+States&deviceType=desktop
x-api-key: YOUR_API_KEY
```

Returns `organicResults`, `relatedQuestions`, `relatedSearches` and other blocks of the page. When Google shows an AI Overview, the response has an `aiOverview` block with a `pageToken`. Change `location` and `deviceType` to compare the same keyword across cities and devices. 10 credits per request.

### AI Overview text and its sources

```bash
GET https://api.hasdata.com/scrape/google/ai-overview?pageToken=TOKEN_FROM_THE_SERP_RESPONSE
x-api-key: YOUR_API_KEY
```

The token is short-lived, so request the AI Overview right after the results page.

### Google AI Mode answer

```bash
GET https://api.hasdata.com/scrape/google/ai-mode?q=best+crm+for+a+small+agency&location=Austin,Texas,United+States
x-api-key: YOUR_API_KEY
```

Returns the answer as blocks (paragraphs, lists, tables) and the references it cites.

### ChatGPT and Gemini answers with sources

```bash
GET https://api.hasdata.com/scrape/chatgpt/chat?prompt=best+crm+for+a+small+agency
GET https://api.hasdata.com/scrape/gemini/chat?prompt=best+crm+for+a+small+agency
x-api-key: YOUR_API_KEY
```

Each returns the answer text and the web sources the assistant used or cited. 10 credits per request.

Run the same prompt set through both and through Google AI Mode to see which domains each one cites and whether a brand is mentioned.

### Scrape a single page

```bash
POST https://api.hasdata.com/scrape/web
x-api-key: YOUR_API_KEY
Content-Type: application/json

{
  "url": "https://example.com/pricing",
  "outputFormat": ["markdown"],
  "jsRendering": false,
  "proxyType": "datacenter"
}
```

Returns the page in the formats listed in `outputFormat` (`html`, `text`, `markdown`). Parameter names are camelCase, and an unknown key is ignored without an error, so check the spelling. 1 credit without JS rendering on datacenter proxies, up to 15 with JS rendering on residential proxies.

## MCP

```bash
# Claude Code: add the server, then run /mcp and sign in
claude mcp add --transport http hasdata https://mcp.hasdata.com/mcp

# Codex
codex mcp add hasdata --url https://mcp.hasdata.com/mcp
codex mcp login hasdata
```

The client opens the HasData sign-in page. After you allow access, the connection gets its own API key, so there is no key to copy.

## When to Use

- **AI visibility checks**: run a fixed prompt set through ChatGPT, Gemini and Google AI Mode every week and record cited domains and brand mentions (the `ai-seo` skill).
- **Rank and SERP feature checks**: the same keyword from several cities and devices, including whether an AI Overview appears.
- **Page extraction**: a competitor's pricing or feature page as markdown for analysis.

## When NOT to Use

- Pages behind a login.
- Platforms that host prospects (LinkedIn, Google Maps). See the sales-outbound rules in [REGISTRY.md](../REGISTRY.md).

## Pricing

- Credit-based. Only successful requests are charged.
- Free plan: 1,000 credits a month, no card required.
- Confirm at https://hasdata.com/prices

## Rate Limits

- Free accounts: 1 concurrent request.
- Paid plans: concurrency depends on the plan.

## Relevant Skills

- ai-seo (citations and brand mentions in AI answers)
- seo-audit (live results page by city and device)
- competitors, competitor-profiling (competitor pages as markdown)
- content-strategy (what AI answers and the results page cover for a topic)
