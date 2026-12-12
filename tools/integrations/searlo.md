# Searlo

Live search results pages as JSON (organic results, People Also Ask, related searches, the knowledge graph and the AI Overview with its cited sources), rank checks for a domain, and answers from ChatGPT, Copilot and Gemini with the sources they cited, on one API key and one prepaid credit balance.

Facts below were checked against the [API documentation](https://searlo.tech/docs) and the public `GET /mcp/info` response on 2026-12-12.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.searlo.tech/api/v1`; `GET` for searches, `POST` for rank checks and batches. [OpenAPI spec](https://searlo.tech/openapi.yaml) |
| MCP | ✓ | Hosted, `https://api.searlo.tech/api/v1/mcp` (Streamable HTTP, stateless), API key in an `X-API-Key` header. `GET /mcp/info` lists the tools and their credit costs without a key |
| CLI | ✓ | [searlo.js](../clis/searlo.js) |
| SDK | ✓ | Python: `pip install searlo` |

## Authentication

- **Type**: API key (keys start with `sk_`)
- **Header**: `x-api-key: {SEARLO_API_KEY}` (`Authorization: Bearer {SEARLO_API_KEY}` is also accepted)
- **Env var** (convention): `SEARLO_API_KEY`
- **Get key**: [dashboard.searlo.tech](https://dashboard.searlo.tech) → API Keys → Create New Key. The key is shown once.

```bash
export SEARLO_API_KEY="sk_..."
curl -s "https://api.searlo.tech/api/v1/search/web?q=email+marketing+software&gl=us&hl=en" \
  -H "x-api-key: $SEARLO_API_KEY"
```

A missing or bad key answers `401 {"success":false,"code":"UNAUTHORIZED","message":"Invalid or expired API key"}`. Errors share that shape, with a stable `code` and, where it applies, `retryable`. `GET /credits/balance` is free and returns `credits.available`. Responses carry `X-Credits-Deducted` and `X-Credits-Remaining`; a request that fails is not charged, while a search that finds nothing is.

## Common Agent Operations

Search endpoints take `q`, `gl` (country, two letters) and `hl` (language). Location is country-level only: a city or state answers `400 CITY_LOCATION_UNAVAILABLE` and is not charged.

### Organic rank snapshot (1 credit)

```bash
GET https://api.searlo.tech/api/v1/search/web?q=email+marketing+software&gl=us&hl=en&limit=10&page=1
```

```json
{
  "searchParameters": { "q": "email marketing software", "type": "search", "gl": "us", "hl": "en", "num": 10, "page": 1 },
  "page": 1,
  "nextPage": 2,
  "organic": [
    { "position": 1, "title": "...", "link": "https://example.com/...", "snippet": "...", "displayedLink": "example.com", "domain": "example.com" }
  ],
  "credits": 1
}
```

- `limit` is 1-10 results per page; results are served down to about result 101. A page past that answers `400 PAGE_OUT_OF_RANGE` with `maxPage`, not charged.
- `organic[].position` counts within the page; add `(page - 1) * limit` for the absolute rank.
- A result wrapped in a `/goto?url=` redirect keeps it in `link` and adds `redirectUrl` and `resolved: false`; `domain` still carries the destination host, which is enough for rank tracking. `POST /search/goto` resolves wrapped links after the `gotoResolveAfter` time in the response (0.05 credits per link).
- `dateRestrict` (`d7`, `w2`, `m1`, `y1`) keeps recent results. It cannot be combined with operators such as `site:` (`400 DATE_FILTER_UNAVAILABLE`, not charged).

```bash
node tools/clis/searlo.js search "email marketing software" --country us --language en --limit 10
node tools/clis/searlo.js search "email marketing software" --page 2 --date m1
```

### Full results page with the AI Overview (3 credits per page)

```bash
GET https://api.searlo.tech/api/v1/serp?q=best+running+shoes&gl=us&hl=en
```

The response holds `organic[]` (the destination is in `url` here, not `link`), `ads[]`, `peopleAlsoAsk[]` (`question` only, no answers), `relatedSearches[]` (`query`), `knowledgeGraph` (or `null`), `topStories[]` and `aioverview`:

```json
"aioverview": {
  "text": "...",
  "markdown": "...",
  "sources": [ { "position": 1, "title": "...", "url": "https://www.example.com/tested", "domain": "example.com" } ],
  "complete": true
}
```

- `aioverview` is `null` when the page showed no AI Overview; its `sources` are the pages it cited. `complete: false` means only part of it could be read.
- 3 credits per page delivered. When the AI Overview had to be completed by rendering the page, the request costs 5 more (8 for one page) and `aioverview.rendered` is `true`. `aioverview=false` drops the overview, never renders and answers faster.
- `pages` (1-10) fetches consecutive pages in one call, each billed; later pages add organic results only.
- Search operators (`site:`, `inurl:`, `intitle:`, `filetype:`) are not served on this endpoint: `422 QUERY_NOT_SERVED`, not charged.

```bash
node tools/clis/searlo.js serp "best running shoes" --country us
node tools/clis/searlo.js serp "best running shoes" --pages 3 --no-aio
```

### Rank check for one domain (3 credits per 10 results of depth)

```bash
POST https://api.searlo.tech/api/v1/rankings/check
{ "keyword": "project management software", "domain": "example.com", "depth": 30, "gl": "us", "hl": "en" }
```

The result carries `position` (or `null` with `found: false`), the ranking `url`, `competitors_above` (up to 20 domains, top first) and `serp_features`. Any subdomain counts as a match. The default `depth` is 100, which costs 30 credits; `depth: 10` costs 3. `POST /rankings/batch` checks up to 20 keywords for one domain, and `GET /rankings/history` returns your own past checks for free, with `change.delta` (positive means the domain moved up) when `keyword` is set.

```bash
node tools/clis/searlo.js rank "project management software" --domain example.com --depth 10
node tools/clis/searlo.js rank-history --domain example.com --keyword "project management software"
```

### AI answers and their citations (ChatGPT 8, Copilot 8, Gemini 4 credits)

```bash
GET https://api.searlo.tech/api/v1/search/ai/chatgpt?q=best+crm+for+startups&gl=us&hl=en
```

The response carries `answer`, `answerMarkdown`, `citations[]` (`index`, `url`, `title`, `domain`), `sources` (the unique cited domains, for share-of-voice counts), `related` and `complete`.

- A live answer takes about 15-45 seconds; use a client timeout of 180 seconds.
- Answers vary from run to run. The same prompt on the same engine and locale within about an hour is served from cache and billed in full; pass `cache=false` for a new sample, and space samples out, because identical requests in flight are merged into one run.
- ChatGPT and Gemini show sources only when they searched the web, so `citations` can be empty on a valid answer.
- `perplexity` and `aimode` answer `403 FEATURE_NOT_AVAILABLE` and are not charged.

To measure citation share, run each prompt several times per engine and count the answers whose `sources` include the domain.

```bash
node tools/clis/searlo.js ask chatgpt "best crm for startups" --country us
node tools/clis/searlo.js ask gemini "best crm for startups" --fresh
```

### Keyword ideas from autocomplete (0.5 credits)

```bash
GET https://api.searlo.tech/api/v1/search/suggestions?q=crm+for&hl=en&limit=10
```

Suggestions are plain strings in `data.suggestions`.

```bash
node tools/clis/searlo.js suggest "crm for" --language en
```

### News monitoring (1 credit)

```bash
GET https://api.searlo.tech/api/v1/search/news?q=acme+corp&gl=us&dateRestrict=d7
```

`news[]` carries `title`, `link`, `source`, `date` (ISO 8601) and `snippet`.

```bash
node tools/clis/searlo.js news "acme corp" --date d7
```

### Preview before spending credits

```bash
node tools/clis/searlo.js serp "best crm" --country us --dry-run
node tools/clis/searlo.js balance
```

`--dry-run` prints the request with the key masked and makes no network call. `balance` is free. The CLI rejects invalid flags before sending anything, and exits 1 on an HTTP error or a `success: false` payload. Put flags after the query.

## MCP Setup

Claude Code:

```bash
claude mcp add --transport http searlo https://api.searlo.tech/api/v1/mcp --header "X-API-Key: $SEARLO_API_KEY"
```

Other clients:

```json
{
  "mcpServers": {
    "searlo": {
      "type": "http",
      "url": "https://api.searlo.tech/api/v1/mcp",
      "headers": { "X-API-Key": "sk_..." }
    }
  }
}
```

Tools: `web_search`, `news_search`, `image_search`, `shopping_search`, `scholar_search` (1 credit each), `ai_answer` (4-8 by engine), `scrape`, `site_map`, `search_and_scrape`, and free account tools (`check_balance`, `get_usage_stats`, `get_search_history`, `get_search_stats`, `get_transaction_history`, `list_api_keys`). The search tools answer in TOON, a compact tabular format, unless you pass `format: "json"`. The full results page and rank checks are API-only: use the CLI or the API for them. A failed tool call is not charged.

## Usage rules

- Don't use the maps endpoints (`/search/maps`, `/search/places`, `/search/reviews`, `/maps/leads`) or the MCP `maps_search` tool: the sales-outbound rules in [REGISTRY.md](../REGISTRY.md) exclude maps scraping.

## Limits

- Country and language only; no city- or state-level results.
- Not available: keyword search volumes, backlinks and domain metrics, Perplexity and AI Mode answers.
- Rate limits are per key and reported in `X-RateLimit-Limit-{Second,Minute,Hour,Day}` headers. A `429 AT_CAPACITY` carries `Retry-After`; a retry before then is refused.
- Results are live pages, not an index: identical requests minutes apart can differ. Cached copies are served unless `cache=false`.
- Credits are prepaid and valid 12 months; prices are on [searlo.tech/pricing](https://searlo.tech/pricing).

## When It Fits

- **Rank tracking** by country and language for a keyword set, with the page that ranks and the domains above it
- **AI Overview monitoring**: whether a query shows one, and which pages it cites
- **AI answer citation tracking** across ChatGPT, Copilot and Gemini for a brand or category
- **Content briefs** from People Also Ask questions, related searches and autocomplete suggestions
- **News monitoring** for a brand, competitor or category

Other guides cover neighbouring jobs: [SearchApi](searchapi.md) for more engines and city-level location, [DataForSEO](dataforseo.md) and [GoAnyAPI](goanyapi.md) for keyword volumes and backlinks, [cloro](cloro.md) for AI Mode and Meta AI answers, and [Google Search Console](google-search-console.md) for Google's own data about your site.

## Relevant Skills

- seo-audit
- ai-seo
- programmatic-seo
- competitor-profiling
- content-strategy
- public-relations

## Links

- [Documentation](https://searlo.tech/docs) · [Docs as one Markdown file](https://searlo.tech/docs/full.md)
- [API reference](https://searlo.tech/api-reference)
- [MCP server](https://searlo.tech/mcp)
