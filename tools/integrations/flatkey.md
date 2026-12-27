# Flatkey

API for text, image and video generation models behind one key. Used here to write ad copy and label customer feedback in bulk, make ad images, turn product photos into videos, and check the words in a finished image before it runs.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | Yes | REST: OpenAI-compatible chat and image endpoints, video jobs you poll |
| MCP | Yes | Hosted remote server: images, videos, model list, balance |
| CLI | Yes | `flatkey` CLI (Node 20+); uploads local files, `--dry-run` shows a request without sending it |
| SDK | - | No SDK of its own. The OpenAI SDKs work with `https://router.flatkey.ai/v1` as the base URL |

## Authentication

- **Type**: API key
- **Header**: `Authorization: Bearer {api_key}`
- **Get key**: https://console.flatkey.ai/keys
- **Env var**: `FLATKEY_API_KEY`. Keep it in an environment variable or secret manager, never in the repo.

All requests are billed to the account that owns the key, from one prepaid balance.

### Give an agent's key its own spending limit

In the console, open the key's three-dot menu, choose **Edit**, turn **Unlimited Quota** off and enter an amount in USD. The same window sets an expiry date and the models the key may call. Once the amount is used up, requests with this key get a `403` while other keys keep working. Do this before a script or an unattended agent makes images or videos.

### Check the balance

```bash
curl https://router.flatkey.ai/v1/credits \
  -H "Authorization: Bearer $FLATKEY_API_KEY"
```

`remaining` is what is left on the account in USD.

## Common operations

### Ad copy variants from one brief

```bash
curl https://router.flatkey.ai/v1/chat/completions \
  -H "Authorization: Bearer $FLATKEY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "deepseek-v4-1-flash-1214",
    "thinking": { "type": "disabled" },
    "response_format": { "type": "json_object" },
    "messages": [
      { "role": "system", "content": "You write search ads. Answer in JSON: {\"ads\": [{\"headline\": \"\", \"description\": \"\"}]}. A headline has at most 30 characters, a description at most 90. Use only facts from the brief." },
      { "role": "user", "content": "Write 10 ads. Brief: steel travel mug, 450 ml, keeps drinks hot for 8 hours, for hikers." }
    ]
  }'
```

The JSON text is in `choices[0].message.content`. Count the characters in your own code before an upload, since models miscount.

### Label thousands of reviews or tickets

Run a script instead of reading the rows into the agent's context. This one reads `reviews.csv` with a `text` column and writes a theme and a mood for each row:

```python
import csv, json, os
from openai import OpenAI

client = OpenAI(base_url="https://router.flatkey.ai/v1", api_key=os.environ["FLATKEY_API_KEY"])
RULES = """Label each review. Answer in JSON:
{"labels": [{"id": 0, "theme": "", "mood": "positive|neutral|negative"}]}
Themes: price, quality, shipping, support, missing feature, other."""

with open("reviews.csv", newline="", encoding="utf-8-sig") as f:
    rows = list(csv.DictReader(f))

with open("labels.csv", "w", newline="", encoding="utf-8") as f:
    out = csv.writer(f)
    out.writerow(["theme", "mood", "text"])
    for start in range(0, len(rows), 25):
        batch = [{"id": i, "text": row["text"]} for i, row in enumerate(rows[start:start + 25])]
        answer = client.chat.completions.create(
            model="deepseek-v4-1-flash-1214",
            response_format={"type": "json_object"},
            extra_body={"thinking": {"type": "disabled"}},
            messages=[
                {"role": "system", "content": RULES},
                {"role": "user", "content": json.dumps(batch, ensure_ascii=False)},
            ],
        )
        labels = {x["id"]: x for x in json.loads(answer.choices[0].message.content)["labels"]}
        for row in batch:
            label = labels.get(row["id"], {})
            out.writerow([label.get("theme", ""), label.get("mood", ""), row["text"]])
```

Try it on 50 rows and read the labels before you run the whole file. Take names, email addresses and order numbers out of the text first.

### Ad image from a prompt

```bash
curl https://router.flatkey.ai/v1/images/generations \
  -H "Authorization: Bearer $FLATKEY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "seedream-5-0",
    "prompt": "Studio photo of an olive green travel mug on a sand-colored background, soft daylight. Large headline at the top, exactly: \"Hot until the summit\"",
    "size": "2048x2048",
    "response_format": "url",
    "watermark": false
  }'
```

`data[0].url` is a temporary link, so download the file. Use `1440x2560` for a vertical ad and `2560x1440` for a wide one. Without `"watermark": false` this model prints an "AI-generated" mark into a corner. Follow the ad platform's own rules on labeling AI-made ads either way.

### Edit an existing product photo

Same request with the photo in `image`. The prompt calls the photos image 1, image 2 and so on, in the order of the list:

```json
{
  "model": "seedream-5-0",
  "prompt": "Put the travel mug from image 1 on a wet rock by a mountain lake at sunrise. Keep its shape, color and logo unchanged.",
  "image": ["https://example.com/product.png"],
  "size": "1440x2560",
  "response_format": "url",
  "watermark": false
}
```

### Check the words in a finished image

Image models misspell words. Let a model that reads pictures look at the ad before it runs, through the same chat endpoint as the ad copy:

```json
{
  "model": "deepseek-v4-1-flash-1214",
  "messages": [{
    "role": "user",
    "content": [
      { "type": "text", "text": "Copy every word in this ad exactly as it is spelled. Then say whether the headline reads: Hot until the summit" },
      { "type": "image_url", "image_url": { "url": "https://example.com/ad.png" } }
    ]
  }]
}
```

It can misread very small print, so check legal lines yourself.

### Product video from a photo

Start from a vertical photo for TikTok, Reels or Shorts. `"ratio": "adaptive"` keeps the photo's shape.

```bash
curl https://router.flatkey.ai/v1/videos \
  -H "Authorization: Bearer $FLATKEY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "seedance-2.0-mini",
    "content": [
      { "type": "text", "text": "Slow push-in on the travel mug while steam rises and morning light moves across it. Quiet wind, no speech." },
      { "type": "image_url", "image_url": { "url": "https://example.com/product.png" }, "role": "first_frame" }
    ],
    "ratio": "adaptive",
    "resolution": "720p",
    "duration": 5,
    "generate_audio": true
  }'
```

The answer has an `id`. Ask for the job every 15 seconds until `status` is `completed` or `failed`, then download the file:

```bash
curl https://router.flatkey.ai/v1/videos/TASK_ID \
  -H "Authorization: Bearer $FLATKEY_API_KEY"

curl -L -o ad.mp4 https://router.flatkey.ai/v1/videos/TASK_ID/content
```

A five-second clip usually takes two to four minutes. If your side times out, look the job up by its id. Sending the request again starts a second job with its own bill. A failed job is refunded.

### New version of an existing clip

Replace the `image_url` item above with a clip you own, and describe what should change:

```json
{ "type": "video_url", "video_url": { "url": "https://example.com/clip.mp4" }, "role": "reference_video" }
```

The clip is an MP4 or MOV of 2 to 15 seconds. Its seconds are billed together with the new ones.

Seedance refuses photos and clips that show real people's faces. The exception is a verified person, see [real-person assets](https://docs.flatkey.ai/guides/seedance#real-person-assets).

## MCP Server Setup

The hosted server has five tools: `generate_image`, `generate_video`, `get_video`, `list_models` and `get_credits`. Inputs are public URLs, and results come back as URLs.

### Claude Code

```bash
claude mcp add --transport http flatkey https://console.flatkey.ai/mcp \
  --header "Authorization: Bearer $FLATKEY_API_KEY"
```

### Codex

```bash
codex mcp add flatkey --url https://console.flatkey.ai/mcp \
  --bearer-token-env-var FLATKEY_API_KEY
```

### Other clients

In a client that takes a remote server with a header, such as Cursor:

```json
{
  "mcpServers": {
    "flatkey": {
      "url": "https://console.flatkey.ai/mcp",
      "headers": { "Authorization": "Bearer YOUR_API_KEY" }
    }
  }
}
```

## CLI

The CLI uploads local files for you and reads `FLATKEY_API_KEY`.

```bash
npm install -g @flatkey-ai/cli@0.3.11

# Show the request without sending it: no key needed, nothing is billed
flatkey image generate --dry-run --model seedream-5-0 --size 1440x2560 \
  --prompt "Flat lay of hiking gear on concrete, top-down" --json

# Edit a local photo
flatkey image generate --model seedream-5-0 --size 1440x2560 --file ./product.png \
  --prompt "Put the travel mug from image 1 on a wet rock by a mountain lake" \
  --output scene.png --json

# Video from a local photo
flatkey video generate --model seedance-2.0-mini --first-frame ./scene.png \
  --ratio adaptive --resolution 720p --duration 5 \
  --prompt "Slow push-in on the mug while steam rises" --output ad.mp4 --json

# Prices of image models, and the balance
flatkey models --type image --pricing --json
flatkey credits --json
```

With `--json` a command prints one JSON object, and errors come as JSON on stderr. `--output` replaces a file of the same name.

## Links

- Docs: https://docs.flatkey.ai
- Error codes: https://docs.flatkey.ai/api-reference/errors
- Key limits: https://docs.flatkey.ai/dashboard/api-keys
- Models that read pictures: https://docs.flatkey.ai/guides/picture-input
- Seedance requests: https://docs.flatkey.ai/api-reference/seedance-video-generation
- MCP server: https://docs.flatkey.ai/guides/flatkey-mcp
- CLI: https://docs.flatkey.ai/guides/flatkey-cli
