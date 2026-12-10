# ABWatcher

Read-only API and MCP server for A/B tests caught on other brands' public pages: what changed, the surface, the likely hypothesis, both screenshots, and the testing tools (Optimizely, VWO, Adobe Target and others) found on each brand's pages. Covers 1,000+ watched brands. It reads other companies' tests; it does not run or report on your own.

Facts below were checked against the [API docs](https://www.abwatcher.com/docs/api) on 2026-12-10.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://www.abwatcher.com/api/v1`, GET with query parameters, JSON |
| MCP | ✓ | Hosted Streamable HTTP server at `https://www.abwatcher.com/api/mcp`, six read-only tools |
| CLI | - | Use plain HTTP or the MCP server |
| SDK | - | Plain HTTP |

## Authentication

- **Type**: API key, `Authorization: Bearer abw_live_...` (an `x-api-key` header also works)
- **Env var** (convention): `ABWATCHER_API_KEY`
- **Get key**: sign up at [abwatcher.com](https://www.abwatcher.com), then Settings, API keys. Every plan, Free included, can create keys.
- A request without a key returns `401 missing_api_key`. On the MCP server, `initialize`, `ping` and `tools/list` answer without a key; every `tools/call` needs one.

## MCP Setup

```bash
# Claude Code
claude mcp add --transport http abwatcher https://www.abwatcher.com/api/mcp \
  --header "Authorization: Bearer $ABWATCHER_API_KEY"
```

```json
// Cursor (~/.cursor/mcp.json)
{
  "mcpServers": {
    "abwatcher": {
      "url": "https://www.abwatcher.com/api/mcp",
      "headers": { "Authorization": "Bearer <your API key>" }
    }
  }
}
```

```toml
# Codex (~/.codex/config.toml)
[mcp_servers.abwatcher]
url = "https://www.abwatcher.com/api/mcp"
bearer_token_env_var = "ABWATCHER_API_KEY"
```

| MCP tool | What it returns |
|----------|-----------------|
| `search_tests` | Tests caught, newest first; filter by `brand`, `surface`, `page_type`, `tool`; `limit` 1-50, `page` |
| `get_test` | One test by `id`: what changed, hypothesis, takeaway, testing tools, both screenshots |
| `search_brands` | Brands watched, most detected tests first; filter by `query`, `industry` |
| `get_brand` | One brand by `domain`: tags, testing tools found, recent tests |
| `who_uses_tool` | Brands where a given testing `tool` was found |
| `list_plays` | Conversion plays caught on brands' pages, rarest first; filter by `category`, `brand` |

## Common Agent Operations

### Find tests by surface, page type or brand

```bash
# Pricing-page tests, newest first
GET https://www.abwatcher.com/api/v1/tests?page_type=pricing&limit=20
Authorization: Bearer $ABWATCHER_API_KEY

# Hero tests at one brand
GET https://www.abwatcher.com/api/v1/tests?brand=monday.com&surface=hero

# surface: hero | pricing | cta | form | social_proof | navigation | layout | copy | other
# page_type: home | pricing | signup | demo | product | features | landing | ...
```

Each test has `id`, `brand`, `domain`, `page_type`, `surface`, `change_summary`, `testing_tools`, `detected_at` and a screenshot URL.

### One test in full

```bash
GET https://www.abwatcher.com/api/v1/tests/{id}
```

Returns what changed, the likely hypothesis, the takeaway, the surface, the testing tools found, and both screenshots (control and variant).

### Brands and their testing stack

```bash
# Brands watched; q matches name or domain
GET https://www.abwatcher.com/api/v1/brands?q=monday&limit=20
GET https://www.abwatcher.com/api/v1/brands?industry=saas

# One brand: tags, testing tools found on its pages, recent tests
GET https://www.abwatcher.com/api/v1/brands/ally.com
```

### Who runs a given testing tool

```bash
GET https://www.abwatcher.com/api/v1/tools/optimizely/brands
# tool ids include: optimizely, vwo, ab_tasty, convert, kameleoon, statsig,
# launchdarkly, adobe_target, posthog, growthbook, mutiny, dynamic_yield, eppo
```

### Conversion plays

```bash
GET https://www.abwatcher.com/api/v1/plays?category=social_proof
# category: ai_integration | calculator | social_proof | urgency | ...
```

## Example Prompts (with the MCP server connected)

- "What is Ally testing on its home page right now?"
- "Which SaaS brands run Optimizely, and what are they testing on pricing pages?"
- "Give me five conversion plays for a signup page, with the brand behind each."

## Other Ways to Get This Data

- **By hand**: load a competitor's page in several clean browser sessions and compare what you see. Slow, and it misses tests served to other segments.
- **Testing tool detection only**: [BuiltWith](https://builtwith.com) and similar tech-lookup services show whether a site loads Optimizely or VWO, without what is being tested.
- **Running your own experiments**: see [optimizely.md](optimizely.md); ABWatcher only reads other brands' tests.

## Rate Limits and Plans

- 60 requests a minute per key, MCP and REST together. Over the limit returns `429 rate_limited` with a retry time.
- A key reads what its workspace sees on its plan. On Free, tests appear 30 days after detection and plays are capped; a newer test returns `403 upgrade_required`. Paid plans see the live feed. See [pricing](https://www.abwatcher.com/pricing).

## When to Use

- Collecting A/B test ideas from what other brands are testing on pricing, hero, CTA and signup surfaces
- Competitor research on a specific brand's page changes and testing stack
- Finding which brands use a given testing tool
- Backing a CRO recommendation with a real example from a named brand

## Relevant Skills

- ab-testing
- cro
- competitor-profiling
- competitors
