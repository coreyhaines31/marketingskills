# Searlo

Live results pages as JSON (organic results, People Also Ask, related searches, the knowledge graph and the AI Overview with its cited sources), news, and answers from ChatGPT, Copilot and Gemini with the sources they cited, on one API key and one prepaid credit balance.

Facts below were checked against the [API documentation](https://searlo.tech/docs) on 2027-01-01.

One job here that the neighbouring search guides don't cover: tell an AI Overview that was not shown (`null`) from one that was only partly read (`complete: false`), so a missing overview is not counted as a lost citation.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.searlo.tech/api/v1`, `GET` for every call below except the link resolver. [OpenAPI spec](https://searlo.tech/openapi.yaml) |
| MCP | ✓ | Hosted, `https://api.searlo.tech/api/v1/mcp` (Streamable HTTP, stateless), API key in an `X-API-Key` header |
| CLI | ✓ | [searlo.js](../clis/searlo.js) |
| SDK | ✓ | Python: `pip install searlo`. Node: `npm install searlo` |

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

A missing or bad key answers `401 {"success":false,"code":"UNAUTHORIZED","message":"Invalid or expired API key"}`. Errors share that shape, with a stable `code` (a few carry the name in `errorCode`) and `retryable`. `GET /credits/balance` is free and returns `credits.available`. Responses carry `X-Credits-Deducted` and `X-Credits-Remaining`; a request that fails is not charged, while a search that finds nothing is. `GET /search/capabilities` is free too and lists the credit cost of every call.

## Common Agent Operations

Query calls take `q` and `hl` (language), and all but autocomplete take `gl` (country, two letters). Location is country-level only: on `/serp`, a city or state in `location` answers `400 CITY_LOCATION_UNAVAILABLE` and is not charged.

### Check an AI Overview without counting a false loss

```bash
GET https://api.searlo.tech/api/v1/serp?q=best+running+shoes&gl=us&hl=en
```

```json
"aioverview": {
  "text": "...",
  "markdown": "...",
  "sources": [ { "position": 1, "title": "...", "url": "https://www.example.com/tested", "domain": "example.com" } ],
  "complete": true
}
```

| `aioverview` | What happened | How to count your domain |
|--------------|---------------|--------------------------|
| `null` | The page showed no AI Overview | Leave the query out: there was nothing to be cited in |
| `complete: true` | It was read in full | Cited if a row of `sources` has your `domain`, otherwise not cited |
| `complete: false` | It was shown, and only part of it could be read | Cited if your `domain` is listed, otherwise open: ask again before you report a loss |
| Any, with `blocksMissing: true` in the answer | Only the results list was read | Open. `device=mobile` returns the phone results list alone, so ask on desktop (the default) |

- Match on `domain`. A source whose redirect could not be followed has an empty `domain`: while one is left, "not cited" is not proven.
- `rendered: true` marks an overview that was completed from the rendered page; that request costs more credits. `aioverview=false` leaves the overview out.

The CLI does the reading: `state` is `not_shown`, `read_in_full`, `read_in_part` or `not_read`, and `cited` is `true`, `false` or `null` (cannot be said from this page).

```bash
node tools/clis/searlo.js overview "best running shoes" --domain example.com --country us
```

### Full results page

The same `/serp` answer holds `organic[]` (the address is in `url`, and `link` repeats it), `ads[]`, `peopleAlsoAsk[]` (`question` only, no answers), `relatedSearches[]` (`query`), `knowledgeGraph` (or `null`) and `topStories[]`. `pages` fetches consecutive pages in one call, each billed; pages after the first add organic results only. Search operators such as `site:` are not served here: `422 QUERY_NOT_SERVED`, not charged.

```bash
node tools/clis/searlo.js serp "best running shoes" --country us
node tools/clis/searlo.js serp "best running shoes" --pages 3 --no-aio
```

### Organic results by country and language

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

- With `limit=10` each `page` is one results page. `position` runs on over the pages (page 2 starts at 11), so it already is the absolute place. Places 1 to 30 are three calls. On `/serp`, `position` starts at 1 in every answer.
- Name a site by `domain`, never by `link`. Most links of a fresh search are `/goto?url=` redirects: the row keeps the redirect in `link`, with `redirectUrl` and `resolved: false`, and `domain` carries the real host at once. When you need the page's own address, send the link to `POST /search/goto` at or after the `gotoResolveAfter` time in the answer, about three minutes after the search.
- `dateRestrict` (`d7`, `w2`, `m1`, `y1`) keeps recent results. It cannot be combined with operators such as `site:` (`400 DATE_FILTER_UNAVAILABLE`, not charged).

```bash
node tools/clis/searlo.js search "email marketing software" --country us --language en --limit 10
node tools/clis/searlo.js search "email marketing software" --page 2 --date m1
```

### AI answers and their citations (ChatGPT, Copilot, Gemini)

```bash
GET https://api.searlo.tech/api/v1/search/ai/chatgpt?q=best+crm+for+startups&gl=us&hl=en
```

The response carries `answer`, `answerMarkdown`, `citations[]` (`index`, `url`, `title`, `domain`), `sources` (the unique cited domains, for share-of-voice counts), `related` and `complete`.

- Answers are produced live: give the client a long timeout (the CLI allows three minutes).
- They vary from run to run. A repeat within about an hour comes from cache and is billed like a new one; pass `cache=false` for a new sample, and space samples out, because identical requests in flight are merged into one run.
- ChatGPT and Gemini show sources only when they searched the web, so `citations` can be empty on a valid answer.
- `complete: false` marks an answer that may be cut short: count a brand it contains, not one it lacks.
- `perplexity` and `aimode` answer `403 FEATURE_NOT_AVAILABLE` and are not charged.

To measure citation share, run each prompt several times per engine and count the answers whose `sources` include the domain.

```bash
node tools/clis/searlo.js ask chatgpt "best crm for startups" --country us
node tools/clis/searlo.js ask gemini "best crm for startups" --fresh
```

### Keyword ideas from autocomplete

```bash
GET https://api.searlo.tech/api/v1/search/suggestions?q=crm+for&hl=en&limit=10
```

Suggestions are plain strings in `data.suggestions`.

```bash
node tools/clis/searlo.js suggest "crm for" --language en
```

### News monitoring

```bash
GET https://api.searlo.tech/api/v1/search/news?q=acme+corp&gl=us&dateRestrict=d7
```

`news[]` carries `title`, `link`, `source`, `date` (ISO 8601) and `snippet`.

```bash
node tools/clis/searlo.js news "acme corp" --date d7
```

### Preview before spending credits

```bash
node tools/clis/searlo.js overview "best crm" --domain example.com --dry-run
node tools/clis/searlo.js balance
```

`--dry-run` prints the request with the key masked and makes no network call. The CLI rejects invalid flags before sending anything, and exits 1 on an HTTP error or a `success: false` payload. Put flags after the query.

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

This guide covers these tools: `web_search`, `news_search`, `image_search`, `shopping_search`, `scholar_search`, `ai_answer`, and the free account tools `check_balance`, `get_usage_stats` and `get_search_history`. The server lists other tools as well; use only the ones named here. Search tools answer in compact text: a web result whose link is still a redirect shows its site first, then the link marked `(redirect)`, and a note above the results says from when those links open. Pass `format: "json"` for every field. The full results page with its AI Overview is not an MCP tool: use the CLI or the API for it.

## Usage rules

- Don't use the maps endpoints (`/search/maps`, `/search/places`, `/search/reviews`) or the MCP `maps_search` tool: the sales-outbound rules in [REGISTRY.md](../REGISTRY.md) exclude maps scraping.

## Limits

- Not available: keyword search volumes, backlinks and domain metrics, Perplexity and AI Mode answers.
- Rate limits are reported in the `X-RateLimit-*` response headers. A `429 AT_CAPACITY` carries `Retry-After`; a retry before then is refused.
- Results are live pages, not an index: identical requests minutes apart can differ. Cached copies are served unless `cache=false`.
- Credits are prepaid; prices are on [searlo.tech/pricing](https://searlo.tech/pricing).

## When It Fits

- **AI Overview monitoring**: whether a query shows one, which pages it cites, and whether a missing citation is a real loss, an overview that was not shown, or one that was only partly read
- **AI answer citation tracking** across ChatGPT, Copilot and Gemini for a brand or category
- **Content briefs** from People Also Ask questions, related searches and autocomplete suggestions
- **News monitoring** for a brand, competitor or category

Other guides cover neighbouring jobs: [SearchApi](searchapi.md) for more engines, city-level location and rank tracking, [DataForSEO](dataforseo.md) and [GoAnyAPI](goanyapi.md) for keyword volumes and backlinks, [cloro](cloro.md) for AI Mode and Meta AI answers and async batches, and [Google Search Console](google-search-console.md) for Google's own data about your site.

## Relevant Skills

- ai-seo
- seo-audit
- programmatic-seo
- competitor-profiling
- content-strategy
- public-relations

## Links

- [Documentation](https://searlo.tech/docs) ([as one Markdown file](https://searlo.tech/docs/full.md)) · [API reference](https://searlo.tech/api-reference) · [MCP server](https://searlo.tech/mcp)
