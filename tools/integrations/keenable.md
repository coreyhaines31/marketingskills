# Keenable

Web search with page text in the results, and a fetch call that returns any URL as clean markdown, through the Keenable REST API.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | `POST /v1/search` and `POST /v1/fetch` at `https://api.keenable.ai` |
| MCP | ✓ | Hosted at `https://api.keenable.ai/mcp` (keyed) and `/mcp-public` (keyless); tools `search_web_pages`, `fetch_page_content` |
| CLI | ✓ | [keenable.js](../clis/keenable.js), standalone Node 18+ |
| SDK | ✓ | Python, TypeScript, Go and Rust (`keenable` package) |

## Authentication

The CLI sends `KEENABLE_API_KEY` as the `X-API-Key` header. Create a key at [keenable.ai](https://keenable.ai) and load it privately into the environment; an empty or malformed value fails locally.

Keenable also has a keyless public tier with a lower hourly rate limit. The CLI never falls back to it silently: with no key set it stops, and you opt in per call with `--keyless`. `--keyless` cannot be combined with a key.

Keenable logs requests under its default data policy, with or without a key; zero data retention is an Enterprise option. See the [data privacy page](https://docs.keenable.ai/data-privacy) before sending sensitive queries or URLs.

This is an optional tool alongside [Exa](exa.md), [Parallel](parallel.md) and [Firecrawl](firecrawl.md). Running it does not change existing providers or skill defaults.

## Setup and common operations

No install or dependencies are required beyond Node 18+. No arguments prints JSON help without credentials or network access.

```bash
node tools/clis/keenable.js
node tools/clis/keenable.js search --query 'B2B SaaS onboarding examples' --max-results 5
node tools/clis/keenable.js search 'newsletter platform pricing' --mode realtime --site beehiiv.com --dry-run
node tools/clis/keenable.js fetch --urls https://example.com/pricing --max-chars 20000
node tools/clis/keenable.js search --keyless 'B2B SaaS onboarding examples'
```

Search returns ranked pages with a `snippet` of the page text; `--mode` is `pro` or `realtime` (omit it to use the account default). `--site` limits to one domain, `--exclude-domains` drops hosts and their subdomains, and `--published-after` takes an ISO date or a relative value such as `30d`. Fetch takes up to twenty URLs and returns markdown per URL; a failed URL carries its own `error` inside a successful response, so check each result. `--max-age-hours 0` reads pages live instead of from a stored copy. The CLI preserves the API's JSON response.

`--dry-run` previews the request with no network and a masked key. `--timeout-ms <1-600000>` defaults to 120000. Requests identify themselves with `X-Keenable-Title: marketingskills`, and redirects are refused. The CLI exits unsuccessfully on HTTP errors and never retries.

## Limits and links

Request limits, prices and mode behavior are set by Keenable and can change; check the pricing page before bulk use. The CLI covers search and fetch only; it does not wrap monitors or the billing endpoint.

- [API reference](https://docs.keenable.ai/api-reference)
- [Pricing](https://docs.keenable.ai/pricing)
- [Data privacy](https://docs.keenable.ai/data-privacy)
