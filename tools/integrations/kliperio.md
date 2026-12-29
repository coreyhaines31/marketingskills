# Kliperio

AI image and video studio with a hosted MCP server. An agent uses it to make ad images, short video clips and UGC-style video ads from a prompt and product photos, or to order a finished video ad from a website link or a description, and to get the price of a job before starting it.

Facts below were checked on 2026-12-22 against the server's tool definitions, the [MCP docs](https://kliperio.com/developers/mcp) and [pricing](https://kliperio.com/pricing). The free, read-only calls were also run live that day; the paid tools were not.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No separate REST API; scripts can call the MCP endpoint directly (example below) |
| MCP | ✓ | Official hosted server at `https://kliperio.com/mcp` (Streamable HTTP, OAuth or a personal token) |
| CLI | - | Not available |
| SDK | - | Not available |

## Authentication

- **Type**: OAuth 2.1 with PKCE (the app opens a sign-in page), or a personal token as `Authorization: Bearer <token>`
- **Get a token**: signed in, at [kliperio.com/connect](https://kliperio.com/connect) → Advanced; it is shown once
- **Env var** (convention): `KLIPERIO_TOKEN`. Keep it in an environment variable or a secret manager, never in the repo.

## MCP Server Setup

### Claude Code

```bash
claude mcp add --transport http kliperio https://kliperio.com/mcp
```

Run `/mcp`, pick `kliperio` and authenticate. In Claude on the web, desktop or phone, add the same address under Settings → Connectors → Add custom connector.

### Codex

```bash
codex mcp add kliperio --url https://kliperio.com/mcp
codex mcp login kliperio
```

## Common Agent Operations

Work in this order: `list_models` → `estimate_price` → show the person the price → `create_job` → `get_job`.

### Price a clip without making it

```bash
curl -X POST https://kliperio.com/mcp \
  -H "Authorization: Bearer $KLIPERIO_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"estimate_price","arguments":{"model":"seedance-2.6","settings":{"duration":10,"resolution":"720p","aspect":"9:16"}}}}'
```

The reply holds the settings as they will be used and the price in tokens, the unit the balance is kept in (1 token is €0.045 on a top-up). `create_job` charges that price, plus 1 token for each `list_library` avatar or background in the job once the plan's monthly uses are spent (from the first use without a plan).

### Bring in the product photo

- `get_upload_url` returns a one-time link for a terminal agent: an HTTP PUT of one file (images and audio up to 15 MB, video up to 60 MB).
- `get_upload_page` is for chat apps with no shell: the person drops up to 6 photos and 2 clips on a page, then the agent calls `get_uploaded_files`.
- `create_job` also takes a public `https` file URL or an earlier job's result as a reference.

### Make a UGC-style ad

1. `write_ad_prompts` with the product, niche and what happens. It returns the video's script, model and settings, and makes nothing.
2. `estimate_price` with those settings.
3. `create_job` with a role on every reference (`person`, `product`, `place`). `list_library` has made-up avatars and empty backgrounds; `list_ad_templates` has ready formats.
4. `get_job` with the returned job id until `done`; `result.download_url` works for 24 hours without a login.

```json
{
  "name": "create_job",
  "arguments": {
    "model": "<model from write_ad_prompts>",
    "prompt": "<script from write_ad_prompts>",
    "settings": {"duration": 10, "resolution": "720p", "aspect": "9:16"},
    "references": [
      {"avatar_id": "<id from list_library>", "role": "person"},
      {"upload_id": "<id from the upload>", "role": "product"}
    ]
  }
}
```

Use the `settings` that `write_ad_prompts` returned; the values here are an example.

### Order one finished ad

`order_ad` takes `about` (the product or service), `website` or `photos`, plus `seconds` (5, 10, 15, 30, 45 or 60) and `language`. Called without `confirm` it returns two prices: made on the person's own connected Claude account (`run_on: "own"`, the default) or on Kliperio's (`run_on: "api"`). Once they pick one, send `confirm: true` with that `run_on`; `own` is refused if no Claude account is connected. Call it with `order_id` for the status.

### Check a video before spending on ads

`check_virality` takes one of the account's finished videos, or a public TikTok, Instagram, Facebook or YouTube link, and returns a score, what works and what to fix. It is an AI's opinion of the video, not a forecast of ad results.

## Tool Reference

| Tool | What it does | Cost |
|------|--------------|------|
| `list_models`, `estimate_price`, `get_job`, `list_jobs`, `get_account` | Models and settings, prices, job status, balance | Free |
| `write_ad_prompts`, `list_ad_templates` | Ad prompts and ready ad formats | Free |
| `list_library` | Made-up avatars and empty backgrounds | Free to list; using one in a job can add 1 token |
| `create_job` | A clip, image, UGC ad, edit or upscale | The estimated price |
| `order_ad` | A finished ad with voice-over, music and editing | Quoted first |
| `check_virality`, `add_subtitles`, `product_analysis`, `ad_writer` | Video review, captions, product report, hooks | Per use |
| `cancel_job` | Stops a job that is still waiting | Free |

## Pricing and Limits

- Prepaid balance: top up in euros, spend tokens. No subscription needed; VAT is added where it applies. Paid jobs need a balance.
- Price depends on the model, seconds and resolution, so quote with `estimate_price` instead of a price list. Current prices: [kliperio.com/pricing](https://kliperio.com/pricing), machine-readable at [kliperio.com/pricing.json](https://kliperio.com/pricing.json).
- A failed job is not charged. A job that is already being made can't be stopped and is charged when it finishes.
- Accounts without a plan can make 10 UGC ads a day.

## Tradeoffs

- Jobs are asynchronous and polled (images in seconds, clips in minutes); there is no completion webhook.
- It makes the files. It doesn't publish them or connect to ad accounts, so upload them with the platform's own tool.
- Top-ups are in euros only, and the tools quote in tokens; pricing.json lists both.
- For other routes to the same jobs: [AdMakeAI](admakeai.md) and [Hermoso](hermoso.md) for ad creative with ad library research, [WaveSpeedAI](wavespeed.md) for direct model access by REST, [HeyGen](heygen.md) for avatar video.
- AI people in these ads are not customers. Don't present one as a real testimonial, and turn on the platform's AI-content label.

## Relevant Skills

- **ad-creative**: generating ad images and variations
- **video**: generating clips and UGC-style ads
