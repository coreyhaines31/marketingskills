# TinyFish

Web search and page reading for agents: TinyFish Search returns ranked web, news or research-paper results as JSON, and TinyFish Fetch returns the content of up to 10 URLs per call as Markdown, HTML or JSON, including pages that need JavaScript to render.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | Search (`GET https://api.search.tinyfish.ai`) and Fetch (`POST https://api.fetch.tinyfish.ai`) |
| MCP | ✓ | Remote server at `https://agent.tinyfish.ai/mcp` (Streamable HTTP); OAuth 2.1 or API key ([docs](https://docs.tinyfish.ai/mcp-integration)) |
| CLI | ✓ | `@tiny-fish/cli` on npm (`tinyfish` command, Node 24+) |
| SDK | ✓ | `tinyfish` (Python), `@tiny-fish/sdk` (TypeScript) |

## Authentication

- **Type**: API key
- **Header**: `X-API-Key: {key}` for the REST APIs. The MCP server also accepts `Authorization: Bearer {key}` from clients that can't do OAuth.
- **Environment variable**: `TINYFISH_API_KEY` (read by the SDKs and the CLI)
- **Get key**: https://agent.tinyfish.ai/api-keys. Keys are shown once.

```bash
export TINYFISH_API_KEY=...
```

## Endpoints

| Endpoint | Purpose |
|----------|---------|
| `GET https://api.search.tinyfish.ai` | Search the web, news or research papers; filter by country, language, domain and date (publication year for papers) |
| `POST https://api.fetch.tinyfish.ai` | Read 1 to 10 URLs and return each page's title, description, author, date and text |

## MCP Setup

Clients that support OAuth sign the user in on first use, with no key to copy. Claude Code:

```bash
claude mcp add --transport http tinyfish https://agent.tinyfish.ai/mcp
```

Clients that need a key in the config:

```json
{
  "mcpServers": {
    "tinyfish": {
      "url": "https://agent.tinyfish.ai/mcp",
      "headers": { "Authorization": "Bearer ${TINYFISH_API_KEY}" }
    }
  }
}
```

Search and page reading are the `search` and `fetch_content` tools. The same server also exposes TinyFish's browser automation tools. Per-client setup: https://docs.tinyfish.ai/mcp-integration

## Common Agent Operations

### Web Search

```bash
curl -s -G "https://api.search.tinyfish.ai" \
  -H "X-API-Key: $TINYFISH_API_KEY" \
  --data-urlencode "query=email marketing platform comparison" \
  --data-urlencode "exclude_domains=reddit.com,quora.com" \
  --data-urlencode "location=US"
```

Each item in `results` has `position`, `title`, `url`, `snippet` and `site_name`, plus `date` when the page has one. Useful parameters:

- `domain_type`: `web` (default), `news` (adds `publisher` and `date`) or `research_paper` (adds authors, venue, year and citation count)
- `include_domains` / `exclude_domains`: one comma-separated string, for example `g2.com,capterra.com`
- `recency_minutes` (for example `10080` for the last week), or `after_date` / `before_date` as `YYYY-MM-DD`. Don't combine the two. Neither works with `domain_type=research_paper`; use `pub_year_min` / `pub_year_max` there
- `location` (country code) and `language`
- `page`: starts at `0`, up to `10`
- `purpose`: an optional sentence saying what the results are for

```bash
tinyfish search query "competitor product launch" --include-domains techcrunch.com,producthunt.com --pretty
```

### Read Pages

```bash
curl -s -X POST "https://api.fetch.tinyfish.ai" \
  -H "X-API-Key: $TINYFISH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://www.notion.com/product", "https://example.com/blog/launch"], "format": "markdown"}'
```

Each item in `results` has `url`, `final_url`, `title`, `description`, `author`, `published_date` and `text`. Useful parameters:

- `format`: `markdown` (default), `html` or `json`
- `links: true` returns every link on the page; `page_metadata: true` returns canonical URL, robots, Open Graph and Twitter card tags (useful for SEO and AEO checks)
- `include_selectors` / `exclude_selectors`: CSS selectors to keep or drop parts of the page, for example `["main"]`
- `ttl: 0` asks for a live read instead of a cached copy

PDF, JSON, plain text and CSV URLs work too. A failed URL does not fail the request: the response is still `200` and the failure is in `errors[]` with a code such as `page_not_found`, `bot_blocked`, `login_required` or `timeout`. Always check `errors[]`.

```bash
tinyfish fetch content get https://www.notion.com/product --format markdown --pretty
```

### Search, Then Read

Run a search, pick the result URLs worth reading, and send up to 10 of them to Fetch in one call. Snippets are short; read the page before quoting a figure, feature or claim from it.

## Usage Rules

- Read public pages only. Pages behind a login usually come back as `login_required`.
- Don't point Fetch at LinkedIn, Google Maps or similar platforms (see the sales-outbound rules in [REGISTRY.md](../REGISTRY.md)). Read a company's own site instead.

## When to Use

- **Competitor research**: positioning, feature and launch pages read from competitors' own sites
- **Content research**: current sources for briefs and articles, with news and research-paper search
- **SEO and AEO checks**: who ranks for a query in a given country, and page titles, descriptions, canonical and Open Graph tags
- **Page extraction**: clean text of landing pages, docs and PDFs for analysis

## Limits

- Search returns one results page per call. Input sizes and error codes are in the [Search reference](https://docs.tinyfish.ai/tinysearch/reference).
- Fetch reads several URLs per call and renders pages that need JavaScript in a browser, so give requests a long client timeout. Request sizes, timeouts and error codes are in the [Fetch reference](https://docs.tinyfish.ai/tinyfetch/reference).

## Docs

- Search API: https://docs.tinyfish.ai/tinysearch/api/search
- Fetch API: https://docs.tinyfish.ai/tinyfetch/api/fetch
- MCP: https://docs.tinyfish.ai/mcp-integration
- Agent-readable docs index: https://docs.tinyfish.ai/llms.txt

## Relevant Skills

- competitor-profiling
- content-strategy
- seo-audit
- ai-seo
- customer-research
