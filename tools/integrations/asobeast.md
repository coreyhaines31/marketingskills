# AsoBeast

Open-source (AGPL-3.0) App Store Optimization tool for the App Store and Google Play: daily keyword ranks, competitors and their listing changes, reviews and listing audits, through a REST API and an MCP server. Runs hosted or self-hosted with Docker.

Facts below were checked against the [API reference](https://docs.asobeast.com/api-reference/introduction), the [MCP docs](https://docs.asobeast.com/mcp/introduction) and the [pricing page](https://asobeast.com/pricing) on 2026-12-21.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, JSON. Hosted base `https://app.asobeast.com/api/backend`; self-hosted base `https://your-host/api/backend` (`http://localhost:3001/api/backend` by default). Read and write, by token scope |
| MCP | ✓ | Streamable HTTP at `<base>/mcp`, or a local stdio server from the source. 49 read tools; 8 write tools listed only to a token with the `write` scope |
| CLI | - | Not available |
| SDK | - | Plain HTTP; the OpenAPI document backs the [API reference](https://docs.asobeast.com/api-reference/introduction) |

## Authentication

- **Type**: personal API token as a Bearer header: `Authorization: Bearer asob_...`. A token in a query string is ignored and answers `401`.
- **Env var**: `ASOBEAST_API_TOKEN` (the MCP docs and examples use it)
- **Get token**: Integrations → API tokens, or the MCP server card → connect an agent. Shown once.
- **Scope**: `read` (default) or `write`. A read token gets `403` on any route that changes data, and the MCP server hides the write tools from it. Optional expiry up to 365 days.
- **What no token can do**: create or revoke tokens, change the password, manage members or delete the workspace. Those routes need a browser session.

## Setup

### Hosted

Sign up at [app.asobeast.com](https://app.asobeast.com) and start the 7-day trial (card required), then mint a token in Integrations. A workspace with no active plan or trial gets `402`.

### Self-hosted

Needs Docker with the Compose plugin.

```bash
curl -fsSLO https://raw.githubusercontent.com/AsoBeast/asobeast/main/docker-compose.pull.yml
printf 'POSTGRES_PASSWORD=%s\nAUTH_SECRET=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .env
chmod 600 .env
docker compose -f docker-compose.pull.yml up -d --wait
```

Open `http://localhost:3001`, create the owner account and mint a token. See the [quickstart](https://docs.asobeast.com/quickstart).

## MCP Server Setup

### Claude Code

```bash
claude mcp add --transport http asobeast https://app.asobeast.com/api/backend/mcp --header "Authorization: Bearer $ASOBEAST_API_TOKEN"
```

For a self-hosted instance, use `https://your-host/api/backend/mcp`.

### Shared `.mcp.json`

```json
{
  "mcpServers": {
    "asobeast": {
      "type": "http",
      "url": "https://app.asobeast.com/api/backend/mcp",
      "headers": { "Authorization": "Bearer ${ASOBEAST_API_TOKEN}" }
    }
  }
}
```

### Codex

```bash
codex mcp add asobeast --url https://app.asobeast.com/api/backend/mcp --bearer-token-env-var ASOBEAST_API_TOKEN
```

Cursor, VS Code, Claude Desktop (through `mcp-remote`), Gemini CLI, Windsurf and the local stdio server are covered in [Connect an agent](https://docs.asobeast.com/mcp/setup).

## Common Agent Operations

```bash
export ASOBEAST_URL=https://app.asobeast.com/api/backend
auth=(-H "Authorization: Bearer $ASOBEAST_API_TOKEN")
```

Every call works on an app in the workspace, so list or import the app first and use its `id`. Countries are two lowercase letters (`us`, `gb`, `de`).

### Apps

```bash
curl "${auth[@]}" "$ASOBEAST_URL/apps"

curl -X POST "${auth[@]}" -H "Content-Type: application/json" \
  -d '{"url": "https://apps.apple.com/us/app/id123456789", "country": "us"}' \
  "$ASOBEAST_URL/apps"
```

Import takes an App Store or Google Play URL and needs a `write` token.

### Keywords and rank history

```bash
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/keywords?country=us"

curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/rankings?country=us&from=2026-12-01&to=2026-12-21"

curl -X POST "${auth[@]}" -H "Content-Type: application/json" \
  -d '{"keywords": ["habit tracker", "streak counter"], "country": "us"}' \
  "$ASOBEAST_URL/apps/$APP_ID/keywords"
```

A `null` position means the keyword was checked and the app was not found within that row's `depth` (up to 200). Do not read it as zero. Dates are UTC `YYYY-MM-DD` strings.

### Research a keyword no app tracks

```bash
curl -X POST "${auth[@]}" -H "Content-Type: application/json" \
  -d '{"keyword": "habit tracker", "store": "GOOGLE_PLAY", "country": "us"}' \
  "$ASOBEAST_URL/keyword-inspections"

curl "${auth[@]}" "$ASOBEAST_URL/keyword-inspections/$INSPECTION_ID"
```

An inspection is queued, then stores the top 50 results, the store autocomplete, popularity and difficulty scores with their source and confidence, and the change since the previous run.

### Competitors and listing changes

```bash
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/competitors"
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/competitors/since-yesterday"
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/keywords/compare?onlyGaps=true"
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/changes?days=30"
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/changes/impact"
```

`changes/impact` reports keyword position and visibility movement after each listing change.

### Audit, reviews and the action queue

```bash
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/audit"
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/reviews?score=1&limit=50"
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/reviews/themes"
curl "${auth[@]}" "$ASOBEAST_URL/apps/$APP_ID/actions"
curl "${auth[@]}" "$ASOBEAST_URL/actions/summary"
```

Every endpoint is in the [API reference](https://docs.asobeast.com/api-reference/introduction). A self-hosted instance also serves its OpenAPI document at `<base>/docs-json` to the owner.

## Rate Limits and Pricing

- Hosted limits are per workspace, not per token: 300 reads, 60 writes and 60 MCP requests a minute on Indie; 900, 200 and 300 on Ultimate. A `429` carries `Retry-After` and `RateLimit-*` headers.
- Self-hosted installs have no API rate limits; store collection is bounded by the instance's own scrape settings.
- The API and MCP server are on both hosted plans, the 7-day trial and self-hosted installs. The trial needs a card and becomes a paid plan unless cancelled.
- Current prices: [asobeast.com/pricing](https://asobeast.com/pricing).

## Tradeoffs

- Works on apps imported into the workspace, not as a lookup service for any app id. One-off phrases go through keyword inspections.
- Popularity and difficulty are estimates from public store signals, not search volumes. An instance with an Apple Ads connection uses Apple's own App Store popularity for the terms Apple publishes. Each score names its source and confidence.
- Google Play orders results by the searcher's country. Self-hosted Google Play ranks outside the server's own country need a proxy pool you configure. The hosted service runs one, but it does not cover every country, and uncovered countries are checked from another country.
- Write tools change only the AsoBeast workspace. Publishing listing text still happens in App Store Connect or Google Play Console.
- Other routes: [ASOScan](asoscan.md) for a hosted ASO API with keyword volume and keyword spy, [SignalShelf](signalshelf.md) for public reviews alone, [App Store Connect CLI](app-store-connect-cli.md) for your own Apple app's data, and AppTweak, Appfigures or Sensor Tower, which have their own APIs.

## Relevant Skills

- **aso**: keyword ranks and their history, listing audits, listing changes and their effect
- **competitors**: a tracked competitor's listing changes, keyword gaps and ratings
- **customer-research**: reading app reviews and review themes
