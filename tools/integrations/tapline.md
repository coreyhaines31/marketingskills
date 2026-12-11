# Tapline

General public-data API for agents. Its endpoints span many sources, including LinkedIn, Google Maps, and crypto data; this guide covers only YouTube, where it returns a video's replay heatmap (the "most replayed" graph) for videos you don't own. Useful when a marketing task needs to know which moments of a competitor's or a category's videos viewers watch again. Billed in credits.

Facts below were checked against the [OpenAPI spec](https://api.tapline.sh/openapi.json) and live calls on 2026-12-07.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.tapline.sh`, GET |
| MCP | ✓ | Hosted server at `https://api.tapline.sh/mcp` (Streamable HTTP, Bearer key) |
| CLI | ✓ | [tapline.js](../clis/tapline.js), standalone Node 18+ |
| SDK | - | Plain HTTP |

## Authentication

- **Type**: API key in the `X-API-Key` header for REST; `Authorization: Bearer <key>` for the MCP server (the MCP server rejects `X-API-Key`)
- **Env var**: `TAPLINE_API_KEY`
- **Get key**: sign up at [tapline.sh](https://tapline.sh), then copy the key from the dashboard
- **Credit balance**: `GET /v1/account/credits` (free)

## MCP Server Setup

### Claude Code

```bash
claude mcp add --transport http tapline https://api.tapline.sh/mcp \
  --header "Authorization: Bearer $TAPLINE_API_KEY"
```

Tools: `search_endpoints` finds an endpoint, `get_endpoint` shows its parameters, `call_endpoint` runs it, and `read_more` returns the rest of a long result.

## Common Agent Operations

### Which moments viewers replay most

```bash
node tools/clis/tapline.js heatmap --video https://www.youtube.com/watch?v=dQw4w9WgXcQ --top 5
# peaks[]: start_time, end_time (seconds) and value, highest first

curl "https://api.tapline.sh/v1/youtube/videos/dQw4w9WgXcQ/heatmap" \
  -H "X-API-Key: $TAPLINE_API_KEY"
# heatmap[]: start_time, end_time, value for each segment, in video order
```

- `value` is relative within one video: the most-replayed segment is 1.0. Compare the shape across videos, not the raw numbers.
- Without `--top` the CLI returns every segment in video order.

### A typical flow

1. Find the videos to study (YouTube search, a competitor's channel, or a list the user gives).
2. `heatmap --top 5` on each video.
3. Read the timed transcript at each peak to see the hook, claim, or demo that viewers replay. [GetYouTubeTranscript](getyoutubetranscript.md) returns transcript segments with start times; [ScrapeCreators](scrapecreators.md) also has a YouTube transcript endpoint.
4. Use the patterns for the user's own hooks, cut-downs, and clip choices (the video skill's edit-anatomy reference).

## Tradeoffs

- Free routes for the same job: for your own channel, YouTube Studio's audience retention report has more detail. For other videos, `yt-dlp -j --skip-download <url>` returns the same replay data in its `heatmap` field if you run and maintain the scraper yourself (YouTube often blocks requests from datacenter IPs, [as yt-dlp's maintainers note](https://github.com/yt-dlp/yt-dlp/issues/10128#issuecomment-2350782316), so it works best from a home connection or behind a proxy you supply).
- The heatmap is relative and has no view counts or drop-off rates; it shows where viewers rewatch, not how many stay.

## CLI Options

- `--dry-run` prints the request with the key masked and makes no network call. No arguments prints JSON help. Neither needs a key.
- `--timeout-ms <1-600000>` sets the per-request deadline (default 120000).
- HTTP errors exit 1 and print the API's error payload. Requests send `marketingskills/tapline-cli` as the User-Agent.

## Usage rules

- Use only the YouTube endpoints this guide documents. Don't call Tapline's LinkedIn or Google Maps endpoints, through REST or the MCP server's `call_endpoint` tool: this library doesn't use LinkedIn scraping or Google Maps scrapers (see the sales-outbound rules in [REGISTRY.md](../REGISTRY.md)).

## Limits and costs

- Each call spends credits. The endpoint reference lists the cost of each call. The balance check (`/v1/account/credits`) is free.
- Public videos only.

## Relevant Skills

- **video**: which hooks and moments in category videos viewers rewatch, for edit-anatomy beat sheets and cut-downs
- **reverse-engineer-marketing**: what a competitor's most-replayed video moments show or claim

## Links

- [OpenAPI spec](https://api.tapline.sh/openapi.json)
- [Tapline](https://tapline.sh)
