# Magic Hour

AI image, video, and audio generation through one API. Marketers use it for ad creative variants, product photo animation, spoken UGC-style ads, voiceovers, and edits to existing images.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST API at `https://api.magichour.ai`; every generation is an async project |
| MCP | ✓ | Hosted Streamable HTTP server at `https://mcp.magichour.ai/` |
| CLI | ✓ | `mh`, with `--dry-run` and credit estimates |
| SDK | ✓ | Python, Node.js, Go, and Rust |

## Authentication

- **Type**: API key
- **Header**: `Authorization: Bearer {api_key}`
- **Env var**: `MAGIC_HOUR_API_KEY`
- **Get key**: Developer Hub > API Keys. The full key is shown once, when it is created.

Check the key and the credit balance before generating. This call spends nothing:

```bash
curl https://api.magichour.ai/v1/account \
  -H "Authorization: Bearer $MAGIC_HOUR_API_KEY"
```

## MCP Server Setup

```bash
claude mcp add --transport http magic-hour https://mcp.magichour.ai/ \
  --header "Authorization: Bearer $MAGIC_HOUR_API_KEY"
```

Listing tools needs no key. Every tool call needs one, and creation tools spend credits. Ask for a balance check first to confirm the connection.

## Common Agent Operations

Generation costs credits and runs in the background. The safe order is: estimate, confirm the cost with the user, create once, save the `id`, then poll that `id`. Sending the create request again starts a second paid job.

### Estimate credits

```bash
GET https://api.magichour.ai/v1/estimate/image?tool=ai-image-generator&model=z-image-turbo&resolution=640px&image_count=4

GET https://api.magichour.ai/v1/estimate/video?tool=image-to-video&model=ltx-2.5&resolution=480p&end_seconds=5
```

Both return `estimated_credits` and create nothing.

### Generate ad image variants

```bash
POST https://api.magichour.ai/v1/ai-image-generator

{
  "name": "Spring launch, square",
  "image_count": 4,
  "model": "z-image-turbo",
  "aspect_ratio": "1:1",
  "resolution": "640px",
  "style": {
    "prompt": "Amber glass bottle on wet slate, soft window light, empty space on the left for a headline"
  }
}
```

`aspect_ratio` takes `1:1`, `16:9`, or `9:16`, so run it once per placement size.

### Animate a product photo

```bash
POST https://api.magichour.ai/v1/image-to-video

{
  "name": "Bottle, slow push",
  "model": "ltx-2.5",
  "resolution": "480p",
  "end_seconds": 5,
  "assets": {
    "image_file_path": "https://example.com/bottle.png"
  },
  "style": {
    "prompt": "Slow camera push. Keep the label still and readable."
  }
}
```

### Upload a local file

`image_file_path` takes a public file URL or an uploaded file. To upload, request a URL, `PUT` the file to `upload_url`, then pass the returned `file_path`:

```bash
POST https://api.magichour.ai/v1/files/upload-urls

{
  "items": [{ "type": "image", "extension": "png" }]
}
```

### Get the result

```bash
GET https://api.magichour.ai/v1/image-projects/{id}
GET https://api.magichour.ai/v1/video-projects/{id}
GET https://api.magichour.ai/v1/audio-projects/{id}
```

`status` moves through `queued` and `rendering` to `complete`, `error`, or `canceled`. Links appear in `downloads` once it is `complete`. They expire, so save the files.

## CLI

Install `mh` from the [CLI repository](https://github.com/magichourhq/magic-hour-cli#install).

```bash
# Show the request without a key, an upload, or a charge
mh video generate --image bottle.png --prompt "Slow camera push" \
  --model ltx-2.5 --resolution 480p --duration 1 --dry-run

# Price it
mh video estimate --tool image-to-video --model ltx-2.5 --resolution 480p --end-seconds 1 --format json

# Resume a project that already exists
mh video wait PROJECT_ID
mh video download PROJECT_ID
```

## Marketing Operations by Endpoint

| Job | Endpoint |
|-----|----------|
| Spoken ad from a prepared image and script | `POST /v1/ai-ugc-ad` |
| Voiceover from text | `POST /v1/ai-voice-generator` |
| Match lips in existing footage to new audio | `POST /v1/lip-sync` |
| Burned-in captions | `POST /v1/auto-subtitle-generator` |
| Edit an existing image from a prompt | `POST /v1/ai-image-editor` |
| Cut out a product photo | `POST /v1/image-background-remover` |

## Limits and Tradeoffs

- Models differ in price, length, resolution, and plan access. Check [models and credit costs](https://docs.magichour.ai/api-reference/models) before choosing one.
- Generated text and logos can come out wrong. Add headlines, prices, and legal copy in a design tool, and compare labels with the real product.
- Get permission before using a person's face or voice. Ad platforms may also require an AI disclosure.
- For avatar presenters, see [heygen.md](heygen.md). For repeatable video from templates or data, see [hyperframes.md](hyperframes.md).

## Official Docs

- [API reference](https://docs.magichour.ai/api-reference/overview)
- [MCP setup](https://docs.magichour.ai/integration/model-context-protocol)
- [CLI](https://docs.magichour.ai/get-started/cli)
- [Input and output files](https://docs.magichour.ai/integration/inputs-and-outputs)

## Relevant Skills

- ad-creative
- image
- video
- social
