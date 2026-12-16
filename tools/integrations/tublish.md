# Tublish

Posting and scheduling to a creator's or small business's connected accounts from one request: Instagram (posts, carousels, Reels, Stories), Facebook (posts and Stories), YouTube, TikTok, Threads, LinkedIn (profile and Page), Discord, Telegram, Bluesky, Mastodon and WordPress. The same account also holds a link-in-bio page, a website with a blog, a subscriber list with newsletters, a content calendar and per-post numbers, all reachable from the API and the MCP server.

Facts below were checked against the [OpenAPI file](https://tublish.com/openapi.json) and the [API reference](https://tublish.com/api) on 2026-12-07.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://tublish.com/api/v1`, JSON bodies; OpenAPI 3.1 at `https://tublish.com/openapi.json`, a Postman collection at `https://tublish.com/api/v1/postman.json` |
| MCP | ✓ | Official remote server at `https://tublish.com/mcp`, signed in with OAuth 2.1 |
| CLI | - | Plain HTTP |
| SDK | - | Plain HTTP |

## Authentication

- **Type**: Bearer API key: `Authorization: Bearer {api_key}` (keys start with `tub_`)
- **Env var** (convention): `TUBLISH_API_KEY`
- **Get key**: the API keys screen in the Tublish account. The key is shown once. API keys and the MCP server come with the Pro and Business plans. MCP clients sign in with OAuth instead of a key.
- **Rate limits**: 60 calls a minute per account; 2,000 calls a day on Pro, 10,000 on Business. A refused call answers 429 with `Retry-After`.

## Common Agent Operations

### Read the account: its Spaces and connected platforms

```bash
GET https://tublish.com/api/v1/account
Authorization: Bearer $TUBLISH_API_KEY
```

Returns the plan, the Spaces (one Space per brand or subject, each with its own connected accounts), the platform ids to use in `platforms`, `sendsWithoutAsking`, and the picture limits (`pictureMaxBytes`, `picturesMax`).

### Post now, or schedule a post

```bash
POST https://tublish.com/api/v1/spaces/{space}/posts
Authorization: Bearer $TUBLISH_API_KEY
Content-Type: application/json

{
  "text": "Three ways to make a carousel people swipe to the end",
  "platforms": ["instagram", "facebook", "linkedin_page"],
  "pictures": ["https://example.com/slide-1.jpg", "https://example.com/slide-2.jpg"],
  "send_at": "2026-12-14T14:00:00+00:00"
}
```

- Leave out `send_at` to send now. A time without its offset is refused.
- `pictures` is a carousel, in order, the first is the cover; `picture_url` or `picture_id` (from `POST /spaces/{space}/pictures`) for a single picture. JPEG, PNG or WebP.
- Leave out `platforms` and the post goes to the platforms ticked on the account's compose screen.
- `story` names platforms (Instagram, Facebook) that get the post as a Story instead: the picture alone, without the words, so a Story needs a picture.
- Each platform is checked against its own limits first; one that cannot take the post sits it out and the reply says why. A platform that fails for a passing reason is tried again, up to 3 tries about five minutes apart.

### See what went out, cancel what waits

```bash
GET    https://tublish.com/api/v1/spaces/{space}/posts?which=sent
DELETE https://tublish.com/api/v1/spaces/{space}/posts/{post_id}
```

`which=sent` lists what went out: to which platforms, which failed and why, the address where each landed when the platform gives one, and that platform's own numbers for the post (views, likes, comments, shares and the rest, read once a night).

### Send a video to several platforms

```bash
POST https://tublish.com/api/v1/spaces/{space}/videos                       # open an upload: answers an address and how to slice the file
PUT  <address>?part=N                                                        # each slice, raw bytes
POST https://tublish.com/api/v1/spaces/{space}/videos/{video_id}/finish     # close the upload
POST https://tublish.com/api/v1/spaces/{space}/videos/{video_id}/send       # send now or at send_at
```

A picture for the video (JPEG, PNG or WebP, up to 3 MB) may be PUT to `<address>?thumbnail`.

### Read the numbers

```bash
GET https://tublish.com/api/v1/spaces/{space}/numbers?which=followers
```

`which` picks the view: `visitors` (the link-in-bio page and website, by day and source), `pages`, `taps` (which buttons people tapped), `followers` and more - see the reference.

## Notes for Agents

- Publishing is outward-facing. A post sent with an API key goes out at once, or at `send_at`, so send or schedule only what the user approved. Through the MCP server, a post waits for the person's own Send button unless they chose to let the assistant send without asking.
- A teammate's key may need the account owner's OK before a post goes out; `GET /waiting` lists what waits.
- Instagram and TikTok need a picture or a video; an Instagram Story takes a JPEG.
- Links in the reference: [Posts](https://tublish.com/api-docs/posts), [Pictures and videos](https://tublish.com/api-docs/media), [Your account](https://tublish.com/api-docs/account).

## Relevant Skills

- **social**: the calendar and the posts this publishes
- **launch**: announcement posts across platforms on one date
- **emails**: newsletters to the subscriber list
