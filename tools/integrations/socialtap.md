# SocialTap

API for public social media and ad library data: profiles, posts, comments, and transcripts on TikTok, Instagram, YouTube, X, Facebook, Reddit, Threads, Bluesky, and other platforms, plus the Meta and Google ad libraries. Each endpoint takes a link as shared, a handle, or a search query, and returns the same fields for a post, profile, or comment on every platform. Billed in credits per successful request.

Facts below were checked against the [OpenAPI spec](https://socialtap.dev/openapi.json) and [docs](https://socialtap.dev/llms.txt) on 2026-12-07.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://socialtap.dev`, GET `/v1/<platform>/<endpoint>` with query parameters |
| MCP | ✓ | Hosted at `https://socialtap.dev/mcp`; OAuth sign-in or an API key. Setup per client: [docs/mcp](https://socialtap.dev/docs/mcp/) |
| CLI | ✓ | `npx socialtap <platform> <endpoint> <link, handle or query>` |
| SDK | ✓ | TypeScript (`socialtap` on npm), Python (`socialtap` on PyPI), Go (`socialtap.dev/sdk/go`) |

## Authentication

- **Type**: API key in the `x-api-key` header (`Authorization: Bearer <key>` also works)
- **Env var** (convention): `SOCIALTAP_API_KEY`
- **Get key**: sign up at [socialtap.dev/signup](https://socialtap.dev/signup/)
- **Credit balance**: `GET /v1/account`, or the `x-credits-remaining` header on any response

For MCP without a browser sign-in, send the key as a header:

```bash
claude mcp add --transport http socialtap https://socialtap.dev/mcp \
  --header "Authorization: Bearer $SOCIALTAP_API_KEY"
```

The server's `find_endpoint` tool names the endpoint and arguments for a need or a link.

## Common Agent Operations

### A channel's recent posts

```bash
# YouTube: latest videos; shorts with &tab=shorts
curl -H "x-api-key: $SOCIALTAP_API_KEY" \
  "https://socialtap.dev/v1/youtube/posts?handle=@stripe&sort=newest"

# TikTok, Instagram, X: newest first
GET https://socialtap.dev/v1/tiktok/posts?handle=notionhq
GET https://socialtap.dev/v1/instagram/posts?handle=notionhq
GET https://socialtap.dev/v1/x/posts?handle=stripe
# Next page on any list: &cursor=<page.next_cursor from previous response>
```

Lists also take `since` and `until` (a date or an RFC 3339 time). Thumbnail and media links from TikTok and Instagram are signed and expire, so download them in the same run.

### Profiles

```bash
curl -H "x-api-key: $SOCIALTAP_API_KEY" \
  "https://socialtap.dev/v1/tiktok/profile?handle=notionhq"
```

`/v1/instagram/profile`, `/v1/youtube/profile`, `/v1/x/profile`, and `/v1/threads/profile` take the same `handle`. A value the platform doesn't show is `null`, not `0`.

### Reddit mentions

```bash
curl -H "x-api-key: $SOCIALTAP_API_KEY" \
  "https://socialtap.dev/v1/reddit/search_posts?query=notion&sort=popular&since=2026-01-01"
# Comments that mention it: /v1/reddit/search_comments?query=notion
```

### Comments and transcripts

```bash
# Comments on a YouTube video; sort=newest or popular
curl -G -H "x-api-key: $SOCIALTAP_API_KEY" "https://socialtap.dev/v1/youtube/comments" \
  --data-urlencode "url=https://www.youtube.com/watch?v=jNQXAC9IVRw" -d sort=popular

# Transcript of a TikTok video
curl -G -H "x-api-key: $SOCIALTAP_API_KEY" "https://socialtap.dev/v1/tiktok/transcript" \
  --data-urlencode "url=https://www.tiktok.com/@notionhq/video/7644332647266700557"
```

Send the post's link as `url`, URL-encoded. `/v1/<platform>/comments` also exists for TikTok, Instagram, X, Facebook, Reddit, and Threads, and `/v1/<platform>/transcript` for YouTube, Instagram, X, Facebook, and Reddit. A transcript returns the platform's captions when it has them; otherwise speech-to-text runs on the audio at a higher price (`transcribe_audio=false` turns it off).

Use comments for what an audience asks, objects to, and wants, in aggregate. Keep the wording; don't keep or build lists of the people who wrote them.

### Ad libraries

```bash
# Meta: find the advertiser's Page, then pass its id as handle
GET https://socialtap.dev/v1/facebook/search_advertisers?query=Notion
GET https://socialtap.dev/v1/facebook/ads?handle=825120160874613&status=active&country=US

# Google Ads Transparency Center: find the advertiser's AR id, then its ads
GET https://socialtap.dev/v1/google/search_advertisers?query=notion
GET https://socialtap.dev/v1/google/ads?handle=<AR id>
```

Ads matching words in their text, across advertisers: `/v1/facebook/search_ads?query=<words>&country=US`. Each ad library endpoint pages with `cursor`. Check the endpoint's [reference page](https://socialtap.dev/docs/reference/) for its date and region filters before calling it.

## Rate Limits and Pricing

- Each account has a requests-per-second ceiling that stops runaway loops; above it, requests fail with `rate_limited` (HTTP 429) and a `retry-after` header.
- Billed in prepaid credits or a monthly plan, per successful request (per page for lists); errors are not charged. Speech-to-text transcripts cost more. See [pricing](https://socialtap.dev/pricing/) and each endpoint's reference page for its credit cost.

## Usage Rules

- Use it for public posts and ad libraries in competitive research: what a brand publishes, how it performs, and what it advertises.
- Don't use it to build lists of people or to collect personal data. For prospecting, see the sourcing rules in [REGISTRY.md](../REGISTRY.md).
- Don't use the LinkedIn or Google Maps endpoints. This repo doesn't scrape LinkedIn or Google Maps.

## Relevant Skills

- **reverse-engineer-marketing**: content teardowns per channel and ad library pulls
- **social**: researching what content works in a niche
- **ad-creative**: pulling competitors' active ads to study
- **influencer-marketing**: reviewing a creator's recent posts and engagement
