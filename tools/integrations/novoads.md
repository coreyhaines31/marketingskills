# Novoads

Makes video and image ads for paid social from a product photo and a prompt: an AI actor who holds the product and speaks the script, captions burned into the video, ad images, voice-overs and music. Also looks up a brand's live Meta ads. Billed in credits.

Facts below were checked against the [API docs](https://docs.novoads.ai), the [MCP page](https://novoads.ai/mcp) and live calls on 2026-12-29.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST with JSON bodies at `https://api.novoads.ai/v1` ([OpenAPI file](https://api.novoads.ai/v1/openapi.json)) |
| MCP | ✓ | Official hosted server at `https://novoads.ai/api/mcp` (Streamable HTTP, OAuth) |
| CLI | ✓ | [novoads.js](../clis/novoads.js), standalone Node 18+ |
| SDK | - | Plain HTTP |

## Authentication

- **Type**: API key, `Authorization: Bearer <key>` (keys start with `novo_`). MCP clients sign in with OAuth and need no key
- **Env var** (convention): `NOVOADS_API_KEY`
- **Get key**: Dashboard → Settings → Developer (`https://novoads.ai/dashboard/settings?tab=api`). The key is shown once
- The workspace needs a paid plan. `GET /me` says whether it has one, and the credits left

## MCP Server Setup

### Claude Code

```bash
claude mcp add --transport http novoads https://novoads.ai/api/mcp
```

Run `/mcp` to sign in. Steps for Claude, ChatGPT, Cursor and VS Code are at [novoads.ai/mcp](https://novoads.ai/mcp). The tools make the same calls as the API; `wait_for_jobs` follows a job and `get_generation` gives its file.

## CLI

[novoads.js](../clis/novoads.js) sends local files, asks the price before it spends anything, and saves the result:

```bash
# Ask the person for the script first. prompt.txt holds the scene and that script,
# like the prompt under "Make a video ad where a person speaks" without its backslashes
node tools/clis/novoads.js upload --file jar.jpg
node tools/clis/novoads.js video --image <assetId> --prompt "$(cat prompt.txt)"
# That was only the price. When the person says yes, run it again with --confirm
node tools/clis/novoads.js video --image <assetId> --prompt "$(cat prompt.txt)" --confirm
node tools/clis/novoads.js job --id <jobId> --wait --save ad.mp4
# Captions are a job of their own, with their own price and jobId
node tools/clis/novoads.js captions --job <jobId>
node tools/clis/novoads.js captions --job <jobId> --confirm
node tools/clis/novoads.js job --id <captionsJobId> --wait --save ad-captions.mp4
```

- `me`, `models`, `image` and `ads` are the other commands. `image` and `ads` show their price first too. `--seconds` changes a video's length from 15.
- The same `video` or `image` command with the same `assetId` is charged once in 24 hours. For another take, or after a failed job, add `--idempotency-key <new text>`.
- `job --wait` stops waiting after 100 seconds. Run it again until the status is `succeeded`, `failed`, `blocked` or `canceled`.
- `--dry-run` prints the request with the key masked and makes no network call. No arguments prints JSON help. Neither needs a key.
- HTTP errors and failed jobs exit 1 and print the API's answer. So does `--save` while the job still runs.

## Common Agent Operations

The same calls over REST. Ask the person for the script, price the call, let them say yes, submit it, then poll.

### Upload a product photo

```bash
curl -X POST https://api.novoads.ai/v1/uploads \
  -H "Authorization: Bearer $NOVOADS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"contentType": "image/jpeg", "sizeBytes": 248193}'
# sizeBytes is the file's exact size. Returns an assetId and an uploadUrl for the file:
curl -X PUT "<uploadUrl>" -H "Content-Type: image/jpeg" --data-binary @jar.jpg
```

### Make a video ad where a person speaks

```bash
curl -X POST https://api.novoads.ai/v1/videos \
  -H "Authorization: Bearer $NOVOADS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "muse-video-2", "durationSeconds": 15, "aspectRatio": "9:16",
       "prompt": "A woman of about 30 talks to her phone, which stands on the bathroom shelf in the evening. Her cheeks are covered in thick white cream. She holds the jar from @Image1 beside her face, its label to the camera, and says, like to a friend: \"This is my whole night routine. One jar. I put it on, I look like a cupcake, and I go to bed. In the morning I wash my face. Done.\" Nothing else is spoken. The product label remains perfectly sharp and identical to the reference image, with its text unchanged and fully legible. No captions and no added text. Vertical 9:16.",
       "referenceAssetIds": ["<assetId>"], "idempotencyKey": "<your own id>"}'
# Returns a jobId. For the price first, send the same body plus "kind": "video" to POST /estimates, which spends nothing
```

- The words in quotation marks are what the person says: about 30 in English fill 15 seconds, and 45 fill 20. The model takes 4 to 30 seconds, but past 25 some words come out wrong.
- To keep one actor across several videos, send their picture as a second reference and name it `@Image2`. For variations, change the first line and send a new `idempotencyKey`.
- `aspectRatio` is `9:16`, `16:9`, `1:1`, `4:3`, `3:4` or `21:9`. The file is a 720p MP4 with sound.
- For a script in another language use `omni-flash`, the API docs' pick for talking scenes: 4, 6, 8, 10, 12 or 15 seconds, in `9:16` or `16:9`. `GET /models` lists every model.

### Follow a job and download its file

```bash
curl https://api.novoads.ai/v1/generations/<jobId> \
  -H "Authorization: Bearer $NOVOADS_API_KEY"
# Every 10 seconds, until succeeded, failed, blocked or canceled. A failed or blocked job gives its credits back
curl -L -o ad.mp4 https://api.novoads.ai/v1/generations/<jobId>/watch \
  -H "Authorization: Bearer $NOVOADS_API_KEY"
```

### Add captions

```bash
curl -X POST https://api.novoads.ai/v1/videos/<jobId>/captions \
  -H "Authorization: Bearer $NOVOADS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"preset": "tiktok-no-box"}'
# A new jobId, followed the same way. GET /caption-presets lists the styles
```

- The words are heard from the sound. When a brand name comes out wrong, send the whole caption in `lines`: `[{"start": 0.1, "end": 2.4, "text": "This is my whole night routine."}]`. The `segments` of `POST /transcripts` (1 credit a minute) have this shape. Once the first copy in `tiktok-no-box` is finished, a corrected one isn't charged.

### Make an ad image

```bash
curl -X POST https://api.novoads.ai/v1/images \
  -H "Authorization: Bearer $NOVOADS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "gpt-image-2.6-flare", "aspectRatio": "4:5", "referenceAssetIds": ["<assetId>"],
       "prompt": "The jar on a dark green background, headline \"Drier than a cracker? Not tonight.\""}'
# Usually answers with the finished image in 60 to 90 seconds
```

### A brand's live Meta ads

```bash
curl -X POST https://api.novoads.ai/v1/competitor-ads \
  -H "Authorization: Bearer $NOVOADS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query": "Huel", "mediaType": "video", "country": "US"}'
# Up to 20 ads. The media links are Meta's and expire soon: download what you need at once
```

- Other companies that run the brand's ads come too, so check `pageName`. The same search again is charged again.

### Other jobs

| Job | REST | MCP tool |
|-----|------|----------|
| A library actor says a script of up to 3 minutes | `POST /videos/talking-actors` | `generate_talking_actor` |
| Save a face made here as an actor for later videos | `POST /actors` | `create_actor` |
| An actor copies the movement of an uploaded clip of 3 to 30 seconds | `POST /videos/animate-actor` | `animate_actor` |
| A 4-second opening: a face, a move and one line | `POST /videos/hooks` | `generate_hook` |
| Join clips, voice-over, music and captions into one ad | `POST /assemblies` | `assemble_ad` |
| Cut the long pauses out of a talking video | `POST /post-productions` | `post_produce_video` |
| Voice-over from text | `POST /voiceovers` | `generate_voiceover` |
| Another voice in a finished video, still in sync (`"output": "video"`) | `POST /voice-changes` | `change_voice` |
| Background music | `POST /music` | `generate_music` |
| An ad read into its hook, beats, on-screen text and casting | `POST /analyses` | `analyze_ad` |
| A product cut out of a photo, on white | `POST /product-cutouts` | `cut_out_product` |
| The background taken out of a video | `POST /background-removals` | `remove_background` |

The fields of one call in this table, out of the 1 MB OpenAPI file:

```bash
curl -s https://api.novoads.ai/v1/openapi.json | jq '.components.schemas[.paths["/voiceovers"].post.requestBody.content["application/json"].schema["$ref"] | split("/") | last]'
```

## Rate Limits and Pricing

- 60 requests a minute per key, 180 per organization. 20 videos run at once, 60 more wait in line.
- One balance of credits pays for the API, the MCP server and the web app, at the same prices. On 2026-12-29 the 15 second video above cost 15 credits (34 on `omni-flash`), its captions 3, the image 1, the ad search 2, and a library actor 200 for each started minute.
- `POST /estimates` prices any call that costs credits: send its body plus a `kind`. A wrong `kind` answers with the list.
- Plans: [novoads.ai/pricing](https://novoads.ai/pricing).

## Tradeoffs

- Videos are asynchronous jobs that are polled; there is no completion webhook. On `muse-video-2` and `omni-flash` half are done in about 2 minutes and 9 in 10 within 4, by Novoads' own count of the 30 days to 2026-12-29. When it is busy `muse-video-2` can take over 10.
- Listen to a video before you publish it: now and then a spoken word comes out wrong.
- It makes files and doesn't publish them. [Meta Ads](meta-ads.md) or a posting tool does that.
- The people are AI actors, so it doesn't replace a real customer's testimonial.
- For other routes to the same jobs: an image or video model directly (see `ad-creative`'s [generative tools reference](../../skills/ad-creative/references/generative-tools.md)), [HeyGen](heygen.md) for avatar video, [AdMakeAI](admakeai.md) for ad images and UGC-style video ads with Meta campaign drafts, [Hermoso](hermoso.md) for ads posted to connected accounts, [WaveSpeed](wavespeed.md) for many models behind one API, and [ScrapeCreators](scrapecreators.md) for ad library data alone.

## Relevant Skills

- **ad-creative**: turning a brief into video and image ads, and variations of them
- **video**: talking-person ads and captions
- **image**: ad images with the product in them
- **reverse-engineer-marketing**: pulling a brand's live Meta ads to study
