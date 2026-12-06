# MuAPI

Pay-as-you-go API that runs hosted image, video, audio and lip-sync models (Flux, Midjourney, GPT Image, Nano Banana, Seedream, Kling, Veo, Sora, Seedance, Hailuo and others) behind one API key. Each model is its own endpoint. Every job is async: submit, then poll for the output URLs. [Open Generative AI](https://github.com/Anil-matcha/Open-Generative-AI) is an MIT-licensed, self-hostable studio UI (web and desktop) for the same API, for people who would rather click than call it.

Facts below come from MuAPI's open-source clients on 2026-12-06: the [Open Generative AI](https://github.com/Anil-matcha/Open-Generative-AI) app, [muapi-cli](https://github.com/SamurAIGPT/muapi-cli) and [muapi-mcp-server](https://github.com/SamurAIGPT/muapi-mcp-server). The live API was not called. Before you rely on an endpoint's inputs, read them from the OpenAPI spec (`muapi.js schema <endpoint>`).

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.muapi.ai/api/v1`. One POST endpoint per model, a shared result endpoint, and an OpenAPI spec at `https://api.muapi.ai/openapi.json` |
| MCP | ✓ | Hosted, `https://api.muapi.ai/mcp` (Streamable HTTP), bearer API key |
| CLI | ✓ | [muapi.js](../clis/muapi.js). MuAPI also publishes its own Python CLI (`muapi-cli`) |
| SDK | - | Plain HTTP |

## Authentication

- **Type**: API key
- **Header**: `x-api-key: {MUAPI_API_KEY}` for REST. The hosted MCP takes `Authorization: Bearer {MUAPI_API_KEY}`
- **Env var** (convention): `MUAPI_API_KEY`
- **Get key**: the MuAPI dashboard (muapi.ai → Dashboard → API keys). Usage is billed against a prepaid credit balance

## Common Agent Operations

### Find a model endpoint and its inputs

Each model is a slug such as `flux-dev-image` or `kling-v3.0-pro-text-to-video`, and each takes its own inputs. Some image models take `width` and `height`, and others take `aspect_ratio`. List the slugs and read one model's request schema from the public spec. Neither call needs a key:

```bash
node tools/clis/muapi.js endpoints --filter kling
node tools/clis/muapi.js schema kling-v3.0-pro-text-to-video
```

Endpoints seen in MuAPI's clients, by job:

| Job | Example endpoints |
|-----|-------------------|
| Text to image | `flux-dev-image`, `flux-2-pro`, `gpt-image-2-text-to-image`, `nano-banana-2`, `seedream-5.0`, `ideogram-v3-t2i`, `midjourney-v7-text-to-image`, `google-imagen4` |
| Edit an image | `flux-kontext-pro-i2i`, `gpt-image-2-image-to-image`, `nano-banana-2-edit` (check with `endpoints --filter edit`), `qwen-image-edit` |
| Text to video | `veo3-text-to-video`, `veo3-fast-text-to-video`, `kling-v3.0-pro-text-to-video`, `seedance-2-text-to-video`, `openai-sora-2-text-to-video`, `minimax-hailuo-02-pro-t2v` |
| Image to video | `veo3-image-to-video`, `kling-o1-image-to-video` and others named `*-image-to-video` or `*-i2v` |
| Lip sync | `sync-lipsync` and others found with `endpoints --filter lipsync` |

### Submit a job

```bash
POST https://api.muapi.ai/api/v1/{endpoint}
x-api-key: $MUAPI_API_KEY
Content-Type: application/json

{
  "prompt": "Overhead flat-lay of a kraft coffee bag on linen, soft morning light",
  "aspect_ratio": "4:5"
}
```

The response carries a `request_id` (some endpoints return `id`). Common inputs are `prompt`, `aspect_ratio`, `image_url` or `images_list` for image-conditioned models, `duration` (seconds) for video, and `image_url` or `video_url` plus `audio_url` for lip sync.

### Poll for the result

```bash
GET https://api.muapi.ai/api/v1/predictions/{request_id}/result
x-api-key: $MUAPI_API_KEY
```

`status` moves through `pending`/`processing` to `completed` or `failed`. When it is `completed`, `outputs` is a list of hosted file URLs. Poll every 2 to 5 seconds. Images usually take seconds and video can take several minutes. A failed result carries `error`, and its `cost.refunded` field says whether the credits came back.

### Upload a reference file

```bash
POST https://api.muapi.ai/api/v1/upload_file
x-api-key: $MUAPI_API_KEY
Content-Type: multipart/form-data   (field: file)
```

Returns the hosted `url` (the clients also accept `file_url` or `data.url`). Pass it as `image_url`, `video_url` or `audio_url`.

### Check cost and balance

```bash
POST https://api.muapi.ai/api/v1/models/{endpoint}/estimate-cost   # same body as the job → { "cost", "currency" }
GET  https://api.muapi.ai/api/v1/account/balance
```

The app uses the estimate for video-to-video models. It may not cover every endpoint.

## CLI

```bash
export MUAPI_API_KEY=...

# Image, waiting for the output URL
node tools/clis/muapi.js generate flux-dev-image \
  --prompt "Overhead flat-lay of a kraft coffee bag on linen" \
  --params '{"width":1024,"height":1280}' --wait

# Vertical product video from an uploaded still
node tools/clis/muapi.js upload --file ./hero.png      # → { "url": ... }
node tools/clis/muapi.js generate kling-v3.0-pro-image-to-video \
  --image-url https://.../hero.png --prompt "slow push-in, steam rising" \
  --aspect-ratio 9:16 --duration 5 --wait

# Submit now and collect later
node tools/clis/muapi.js generate veo3-text-to-video --prompt "..."   # → { "request_id": ... }
node tools/clis/muapi.js wait <request_id> --interval-ms 5000 --max-polls 120

node tools/clis/muapi.js balance
node tools/clis/muapi.js estimate veo3-text-to-video --prompt "..." --duration 8
```

`--params` takes any JSON inputs the model's schema lists. `--prompt`, `--aspect-ratio`, `--image-url`, `--video-url`, `--audio-url`, `--resolution` and `--duration` override the same fields in it. `--dry-run` prints the request with the key masked and sends nothing.

## MCP

```bash
claude mcp add --transport http muapi https://api.muapi.ai/mcp \
  --header "Authorization: Bearer $MUAPI_API_KEY"
```

Tools for generation work: `search_models`, `muapi_image_generate`, `muapi_image_edit`, `muapi_video_generate`, `muapi_video_from_image`, `muapi_audio_create`, `muapi_audio_from_text`, `muapi_enhance_upscale`, `muapi_enhance_bg_remove`, `muapi_edit_lipsync`, `muapi_edit_clipping`, `muapi_predict_result` and `muapi_account_balance`. The server also exposes `muapi_account_topup` (a payment checkout) and `muapi_keys_create`/`muapi_keys_delete`. Call those only when the user asks for that exact action.

## Self-hosted studio (Open Generative AI)

Open Generative AI is a Next.js app with an Electron desktop build. It wraps the same API in image, video, lip-sync, cinema and workflow studios. The user brings their own MuAPI key, which the app keeps in local storage. To run it:

```bash
git clone https://github.com/Anil-matcha/Open-Generative-AI.git
cd Open-Generative-AI && npm run setup && npm run dev   # http://localhost:3000
```

Use it when a person wants to browse models and iterate visually. Use the API or CLI when an agent produces assets in bulk or inside a workflow. The desktop app can also run some image models locally with no API calls.

## Credits and Limits

- Each model has its own price in credits. Video costs far more than images, and price grows with duration and resolution. Run `estimate` or check the dashboard before a batch, and tell the user the expected spend.
- `402` means the balance is too low, `401`/`403` a bad key, `429` rate limited.
- Output URLs are hosted by MuAPI. Download anything you need to keep.

## Agent Guidance

- **Confirm spend before batches.** Ad variants multiply quickly: 5 hooks × 3 formats × 2 video models is 30 billed jobs.
- **Each ad platform's policy still applies.** The models moderate in different ways, and the studio app advertises fewer filters. Whether a model will render something says nothing about whether Meta, TikTok or Google will run it. Do not generate a real person's likeness, a celebrity, or a competitor's trademark without documented permission. Disclose AI-generated people where the platform requires it.
- **Pick the model from the schema, not the name.** Read `schema <endpoint>` for the input names, allowed aspect ratios and durations before the first call.
- For prompt structure, model trade-offs and ad formats, see the `ad-creative` skill and its [generative tools reference](../../skills/ad-creative/references/generative-tools.md).

## Links

- [Open Generative AI (GitHub)](https://github.com/Anil-matcha/Open-Generative-AI)
- [muapi-cli (GitHub)](https://github.com/SamurAIGPT/muapi-cli)
- [muapi-mcp-server (GitHub)](https://github.com/SamurAIGPT/muapi-mcp-server)
- [OpenAPI spec](https://api.muapi.ai/openapi.json)
