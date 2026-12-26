# ASO Gauge

App Store and Google Play rank checks for any app: a free hosted MCP server that searches the store once and says where an app stands for one keyword in one country, without an account or a key, and a desktop app whose own local MCP server reads the ranks it measures every day.

Facts below were checked against the live server's `tools/list` answer, the [MCP page](https://asogauge.com/mcp/) and the [pricing page](https://asogauge.com/pricing/) on 2026-12-25.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | One plain-text address, `GET https://mcp.asogauge.com/rank`, no key. No other REST endpoint |
| MCP (hosted) | ✓ | Streamable HTTP at `https://mcp.asogauge.com/mcp`, no sign-in. 2 read-only tools: `check_rank`, `check_app_name` |
| MCP (local) | ✓ | stdio server installed with the desktop app (macOS, Windows, Linux). 14 tools over the keywords the user tracks |
| CLI | - | Not available |
| SDK | - | Any MCP client |

## Authentication

- **Hosted server**: none. No account, no key, nothing to store.
- **Local server**: none. It runs on the user's computer and reads what the app measured there, so the app has to be installed and opened once.

## MCP Server Setup

### Claude Code

```bash
claude mcp add --transport http asogauge https://mcp.asogauge.com/mcp
```

### Shared `.mcp.json`

```json
{
  "mcpServers": {
    "asogauge": { "type": "http", "url": "https://mcp.asogauge.com/mcp" }
  }
}
```

### The desktop app's server

```json
{
  "mcpServers": {
    "aso-gauge": {
      "command": "/Applications/ASO Gauge.app/Contents/Resources/bin/aso-gauge-mcp"
    }
  }
}
```

That is the macOS path. On every system, Settings › AI Assistant in the app shows the right one.

## Common Agent Operations

### Where an app stands for a keyword

Without any setup, any agent that can open a page or run `curl` gets the answer in plain text:

```bash
curl "https://mcp.asogauge.com/rank?keyword=habit+tracker&country=gb&app=1234567890"
```

`keyword`, `country`, `store` and `app` mean the same as in the tool below. The status is always 200: a missing word, an unknown country or the daily limit is explained in the text.

With the MCP server:

`check_rank` takes `keyword` (required), `country` (two letters, `us` by default), `store` (`app_store` by default, or `google_play`) and `app` (a store link, an App Store id, a Google Play package or a name). The app can be anyone's. Without `app` it returns the first ten results only.

```bash
curl https://mcp.asogauge.com/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"check_rank","arguments":{"keyword":"habit tracker","country":"gb","app":"https://apps.apple.com/us/app/id1234567890"}}}'
```

The answer has the rank, the first ten apps with their ids, how many of them hold the keyword in their name, and `results_read` (up to 250 on the App Store, up to 30 on Google Play). An app that isn't found is below that depth, or not returned for that search.

### What a name holds of the searches it targets

`check_app_name` takes `name` and 1 to 10 `searches`. It says whether the name opens with each search, holds it further on, has its words apart or lacks them, gives the measured top-ten share of small apps whose names did the same ([467 App Store searches in 13 countries](https://asogauge.com/app-name-study/)), and proposes a name with the search first when it fits in 30 characters. Nothing is searched in the store.

### Daily ranks, popularity and history (local server)

| Tool | Returns |
|------|---------|
| `apps`, `status`, `today`, `grid` | The tracked apps, whether today's measurement is done, the biggest moves, every keyword by country |
| `keywords`, `keyword_history` | Rank, 7-day change, popularity and difficulty per keyword; one keyword day by day with its top 10 |
| `keyword_ideas`, `keyword_scores` | Store suggestions for a word; popularity, difficulty and live rank for up to 10 phrases |
| `competitors`, `audit` | Apps in the top 10 of the user's keywords; everything a listing audit needs for one country |
| `add_app`, `track_keyword`, `track_keywords`, `follow_competitor` | Add to what is measured from the next day. No tool deletes anything |

## Rate Limits and Pricing

- Hosted server: free, 10 rank checks a day per connection, the plain-text address and `check_rank` counted together. `check_app_name` has no limit.
- Desktop app: 7-day trial without a card, then one payment per computer. See [pricing](https://asogauge.com/pricing/).

## Tradeoffs

- One check is one search at one moment. Ranks move from day to day, so compare several days before crediting a listing change.
- The hosted server gives no search volume. Popularity is in the desktop app only, and is marked as an estimate where Apple's figure isn't available.
- Ten checks a day answer a question, they don't cover a full keyword list. For volume and batches: [ASOScan](asoscan.md), [DataForSEO](dataforseo.md), AppTweak, Appfigures or Sensor Tower.
- No downloads, revenue or reviews: see [App Store Connect CLI](app-store-connect-cli.md) for the user's own Apple app and [SignalShelf](signalshelf.md) for public reviews.

## Relevant Skills

- **aso**: an exact rank for the app being audited, or for a competitor, and a check of the title against its target searches
- **competitors**: where a competitor's app stands on a shared keyword
