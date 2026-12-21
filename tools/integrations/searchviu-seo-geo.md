# searchVIU SEO & GEO

Free, read-only MCP server with a sourced timeline of updates in Google, Bing and AI assistants since 2003: core and spam updates, Search incidents, Search Console reporting issues, unconfirmed ranking volatility, and model or retrieval changes in ChatGPT, Gemini, Perplexity, Copilot and Claude. The same data is published as JSON and CSV feeds under CC BY 4.0.

Facts below were checked against the live server (version 1.0.2) and the [repository](https://github.com/VIU-one/search-ai-updates) on 2026-12-21.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No query API; the full dataset is published as JSON and CSV feeds (see below) |
| MCP | ✓ | Remote server over Streamable HTTP at `https://mcp.searchviu.com/mcp` |
| CLI | - | |
| SDK | - | |

## Authentication

None. The server is read-only and has no sign-in. It allows 600 requests per minute per IP and counts calls per tool and client name, without arguments or IP addresses.

## MCP Setup

```bash
claude mcp add --transport http searchviu-seo-geo https://mcp.searchviu.com/mcp
```

Any client that supports remote MCP servers takes the same URL.

## Tools

| Tool | Returns |
|------|---------|
| `updates_around_date` | Everything around a date (`date`, `days_before`, `days_after`), including rollouts that started before the window |
| `current_updates` | What is rolling out or announced right now |
| `search_updates` | Entries filtered by `engines`, `kinds`, `update_types`, `surfaces`, `from`/`to`, `min_impact`, `country` and free text |
| `get_update` | One entry in full: dates, scope, the operator's status messages, all sources, and the reasoning behind the impact estimate |

Every tool takes `lang` (`en` or `de`).

## Common Agent Operations

```json
{"tool": "updates_around_date", "arguments": {"date": "2026-12-05", "days_before": 14, "days_after": 7, "engines": ["google"]}}
{"tool": "current_updates", "arguments": {"engines": ["google"]}}
{"tool": "search_updates", "arguments": {"engines": ["google"], "update_types": ["core"], "from": "2024-01-01", "sort": "newest"}}
{"tool": "get_update", "arguments": {"id": "2026-11-10-november-2026-core-update"}}
```

Reading the results:

- `kind` separates official updates, incidents, Search Console reporting issues, unconfirmed volatility, observations and announcements. Report unconfirmed entries as unconfirmed.
- The impact score (0–5) is an editorial estimate with a stated basis and confidence, not a measurement of the user's site.
- An update in the same window is a candidate cause, not proof. Check that the drop matches the update's scope (surface, country, vertical) and timing before naming it.

## Data Feeds Without MCP

- All entries, full detail: `https://raw.githubusercontent.com/VIU-one/search-ai-updates/main/dist/updates.json`
- Subsets in `dist/google/`, `dist/bing/` and `dist/ai/`, each also as `timeline.json` (compact) and `updates.csv`
- License CC BY 4.0, credited as "searchVIU Search & AI Updates"

## Links

- [Server documentation](https://www.searchviu.com/en/seo-geo-mcp/)
- [Repository and feeds](https://github.com/VIU-one/search-ai-updates)
- [Browsable timeline](https://www.searchviu.com/en/search-ai-updates/)
