# Wondercraft

API for product video clips, images, voice-overs, music and sound effects. Used here to turn a product photo into a clip, and to add a voice and music to a video made with Remotion or Hyperframes.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | Yes | REST: start a job, then fetch the result |
| MCP | Yes | Hosted remote server, no local install |
| CLI | - | - |
| SDK | - | Plain HTTP, with an OpenAPI schema on each docs page |

## Authentication

- **Type**: API key (needs a paid plan)
- **Header**: `X-API-KEY: {api_key}`
- **Get key**: Workspace settings > API keys, in the Wondercraft app
- **Env var**: `WONDERCRAFT_API_KEY`. Keep it in an environment variable or secret manager, never in the repo.

Video, image, voice, music and sound effect jobs spend the workspace's credits. Searches, model lists and status checks are free.

## How a request works

1. `POST` to `https://api.wondercraft.ai/v1/video`, `/image`, `/music`, `/sound-effect` or `/podcast/scripted`. The response contains `job_id`. The first four also return `estimated_credits`.
2. `GET` the same path with the job id, for example `/video/{job_id}`, until it is done. Video, image, music and sound effect jobs end with `status` `succeeded` or `failed`. Voice jobs end with `finished: true`.
3. Download the file. Links are valid for 24 hours. Fetch the job again for a new link.

A `POST` starts the paid job at once, so tell the user what it will make and cost before sending it. If a request times out, do not send it again by itself: the first job may be running, and a second one is charged separately.

## Common operations

### Product video from a photo

Upload the photo (PNG, JPEG or WebP, up to 20 MB). The response contains `image_id`:

```bash
curl -X POST https://api.wondercraft.ai/v1/image/upload \
  -H "X-API-KEY: $WONDERCRAFT_API_KEY" \
  -F "image=@product.jpg"
```

List the models. Each one shows its modes, durations, aspect ratios and credits per second:

```bash
curl https://api.wondercraft.ai/v1/video/models \
  -H "X-API-KEY: $WONDERCRAFT_API_KEY"
```

Start the clip. For a clip from text alone, leave out `start_frame_image_id`:

```bash
curl -X POST https://api.wondercraft.ai/v1/video \
  -H "X-API-KEY: $WONDERCRAFT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model_id": "gemini-omni-flash",
    "prompt": "Slow push-in on the lamp as it switches on, keep its shape and color",
    "start_frame_image_id": "IMAGE_ID",
    "aspect_ratio": "9:16",
    "resolution": "720p",
    "duration": 5
  }'
```

### Voice-over

Find a voice and use its `id`:

```bash
curl -X POST https://api.wondercraft.ai/v1/voice/search \
  -H "X-API-KEY: $WONDERCRAFT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "query": "warm", "limit": 5 }'
```

The endpoint is called `podcast`, but it reads any script. For a video, send one request per scene so each line is its own file:

```bash
curl -X POST https://api.wondercraft.ai/v1/podcast/scripted \
  -H "X-API-KEY: $WONDERCRAFT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "script": [
      { "voice_id": "VOICE_ID", "text": "Drop in your screen recording." }
    ]
  }'
```

### Music and sound effects

`duration_seconds` is 10 to 300 for music and 1 to 10 for a sound effect:

```bash
curl -X POST https://api.wondercraft.ai/v1/music \
  -H "X-API-KEY: $WONDERCRAFT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "prompt": "Calm electronic, steady beat, no vocals", "duration_seconds": 20 }'

curl -X POST https://api.wondercraft.ai/v1/sound-effect \
  -H "X-API-KEY: $WONDERCRAFT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "prompt": "soft, short whoosh", "duration_seconds": 1 }'
```

### Fetch the result

```bash
curl https://api.wondercraft.ai/v1/video/JOB_ID \
  -H "X-API-KEY: $WONDERCRAFT_API_KEY"
```

## Fitting a voice-over to a video made from code

The common mistake is narration that is longer than its scene, so the last words are cut off or two lines overlap. These steps work with audio from any tool, or your own recording.

1. Make one file per scene, then measure each one:

   ```bash
   ffprobe -v error -show_entries format=duration -of csv=p=0 public/audio/hook.mp3
   ```

2. Compare it with the scene. In Remotion, a scene lasts `durationInFrames / fps` seconds. In Hyperframes, read `data-duration`. In a Remotion `<TransitionSeries>`, each scene after a transition starts earlier by the length of that transition.
3. If a line is too long, shorten the text and make that one file again, or make the scene longer.
4. Turn the music down while someone speaks. In Remotion (add the package with `npx remotion add @remotion/media`):

   ```tsx
   import { Audio } from "@remotion/media";
   import { Sequence, interpolate, staticFile } from "remotion";

   // First and last frame of each voice line
   const lines = [
     { file: "audio/hook.mp3", from: 6, to: 99 },
     { file: "audio/cta.mp3", from: 390, to: 480 },
   ];

   const musicVolume = (frame: number) =>
     Math.min(
       ...lines.map(({ from, to }) =>
         interpolate(frame, [from - 10, from, to, to + 10], [0.5, 0.12, 0.12, 0.5], {
           extrapolateLeft: "clamp",
           extrapolateRight: "clamp",
         }),
       ),
     );

   export const Soundtrack = () => (
     <>
       <Audio src={staticFile("audio/music.mp3")} volume={musicVolume} />
       {lines.map(({ file, from }) => (
         <Sequence key={file} from={from}>
           <Audio src={staticFile(file)} />
         </Sequence>
       ))}
     </>
   );
   ```

5. Render, then listen to the last line.

## MCP Server Setup

The hosted server has the same operations as tools: `list_video_models`, `generate_video`, `search_voices`, `create_podcast_from_script`, `generate_music`, `generate_sound_effect`, and a `get_..._job` tool for each result. By default, a tool that spends credits first returns the price and starts only after the user says yes.

### Claude Code

```bash
claude mcp add --transport http wondercraft https://mcp.wondercraft.ai/mcp \
  --header "X-API-KEY: $WONDERCRAFT_API_KEY"
```

### Other clients

Use the remote URL `https://mcp.wondercraft.ai/mcp` with an `X-API-KEY` header. For apps that cannot send a header, see the [MCP setup guide](https://docs.wondercraft.ai/mcp-server).

## Limits

- One clip is up to 30 seconds, depending on the model. Longer videos are made of several clips.
- Generated clips change small details. Check logos, labels and text on the product before publishing.

## Docs

- [Image and video generation](https://docs.wondercraft.ai/image-video-generation)
- [MCP server](https://docs.wondercraft.ai/mcp-server)
- [API reference index](https://docs.wondercraft.ai/llms.txt)

## Relevant Skills

- video
- ad-creative
- social
