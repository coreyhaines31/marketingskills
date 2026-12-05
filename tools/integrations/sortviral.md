# SortViral

TikTok, Instagram and YouTube MCP server: sorts any creator's posts by views and finds the viral outliers. It loads a creator's TikTok, Instagram, YouTube, Facebook (Reels) or Pinterest posts, sorts them by views, scores each one against the creator's usual (an outlier score), and returns them so an agent can find the formats that keep beating it. Useful when a content or competitor task needs what is working for a competitor, a creator in the category, or a search term right now. Free, no API key.

It runs in the user's own Chrome through the free SortViral Chrome extension, signed in as them, and is read-only: it never posts, likes, follows or messages.

Facts below were checked against the [setup page](https://sortviral.com/ai/), the [sortviral-mcp](https://www.npmjs.com/package/sortviral-mcp) package (1.1.2) and its tool schemas on 2026-12-04.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | Use the MCP server |
| MCP | ✓ | Local stdio server, `npx -y sortviral-mcp` (Node.js 18+); talks to the extension over `ws://127.0.0.1` |
| CLI | - | Use the MCP server |
| SDK | - | - |

## Authentication

- **Type**: none. No API key or account.
- **Requires**: Chrome open with the free [SortViral Chrome extension](https://chromewebstore.google.com/detail/dpeebhlgjdcgmeceoajfipifboiglfgj). Pages load in a background tab of the user's Chrome with the user's own platform sessions, so what an agent sees is what that user can see.
- If a tool answers "SortViral is not connected", the extension is missing or Chrome is closed. Pass the install link from that answer to the user, then retry.

## MCP Server Setup

### Claude Code

```bash
claude mcp add sortviral -- npx -y sortviral-mcp
```

### Claude Desktop, Cursor, Windsurf, Cline

```json
{
  "mcpServers": {
    "sortviral": { "command": "npx", "args": ["-y", "sortviral-mcp"] }
  }
}
```

### Codex

```bash
codex mcp add sortviral -- npx -y sortviral-mcp
```

Check the connection with `list_watchlist`: a working call returns the user's Watchlist (often empty at first).

## Common Agent Operations

### One creator's best posts

```
sort_page { "url": "https://www.tiktok.com/@mrbeast", "metric": "outlier", "days": 90, "limit": 20 }
```

- `url`: an Instagram Reels or Posts tab, TikTok profile, YouTube Videos or Shorts tab, Facebook Page Reels tab, Pinterest profile or board, or a search, hashtag or sound page.
- `metric`: `outlier` (default), `views`, `rising`, `engagement`, `likes`, `comments`, `shares`, `saves`, `newest`.
- The whole page is loaded and scored; `limit` (default 50, max 500) only caps what comes back.

### Standout posts across several competitors

```
find_outliers { "creators": ["https://www.instagram.com/brand_a/", "https://www.tiktok.com/@brand_b"], "days": 90, "limit": 20 }
```

Up to 25 profile links on any supported platform. Each post is scored against its own creator's usual, so small and large accounts compare fairly.

### Recurring formats

```
find_formats { "url": "https://www.instagram.com/creator/" }
```

Returns the creator's posts with captions, transcripts where published, and outlier scores, for the agent to group into formats (a hook pattern plus how the video is filmed). Rank formats by the median outlier score of their posts, not their single best post, and treat a format resting on 2 or 3 posts as a weak signal. On Instagram, pass the profile link, not the Reels tab: only the profile page carries captions.

### Search a niche

```
search { "platform": "tiktok", "query": "iphone review", "metric": "outlier" }
```

`platform` is `instagram`, `tiktok` or `pinterest`.

### Track competitors over time

```
add_to_watchlist { "url": "https://www.tiktok.com/@competitor" }
scan_watchlist { "days": 7, "limit": 10 }
```

`list_watchlist` returns who is on it. `find_formats` with `"url": "watchlist"` reads every scanned Watchlist creator at once.

### More creators like one

```
similar_accounts { "url": "https://www.instagram.com/mkbhd/", "days": 14, "limit": 10 }
```

Instagram only. Each similar account comes with followers, reach (median views ÷ followers) and a trend (rising, steady, flat). Reading the list follows no one.

### One post, or a video's words

```
get_post { "url": "<post link>" }
get_transcript { "url": "<TikTok or YouTube video link>" }
```

`get_transcript` returns published captions only; Instagram, Facebook and Pinterest publish none on the web.

## What the Numbers Mean

- **Outlier score**: views ÷ the creator's usual (the median of their 30 most recent posts). 1.0x is a normal post; 3x and up is a real outlier. On search, hashtag and sound pages it is views ÷ the creator's followers.
- **Rising**: views per day, for posts under 30 days old.
- **Engagement rate**: (likes + comments + shares) ÷ views.

## Notes for Agents

- Platforms hide some numbers (Instagram shares, YouTube likes on Shorts lists); missing ones are left out, never estimated.
- Each call loads real pages in the user's Chrome, so large scans take time. Narrow with `days` before raising `limit`.
- Views are not outcomes. A single huge outlier is luck until something repeats; join with the user's own conversion data before calling a format a winner.
- It covers organic posts only: no LinkedIn, DMs or ad libraries.
