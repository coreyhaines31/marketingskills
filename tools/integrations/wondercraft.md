# Wondercraft

AI commercial video and studio audio platform with a hosted MCP server. Generate commercial B-roll video, keyframes, custom music underscores, sound effects, and discover 2,000+ studio voices (ElevenLabs, Google Gemini TTS, and custom cloned brand voices) from one endpoint. Useful both standalone and as the audio/sound-design layer for Remotion or HyperFrames compositions.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | Yes | REST API for video, image, music, sound effects, and voice catalog |
| MCP | Yes | Hosted Streamable HTTP MCP server (`https://mcp.wondercraft.ai/mcp`), no local install |
| CLI | Optional | Offline, MIT-licensed soundtrack cue-sheet CLI and Agent Skill for Remotion ([wondercraft-soundtrack-skill](https://github.com/wondercraft-tycoon/wondercraft-soundtrack-skill), run from a clone, not on npm) |
| SDK | - | Standard HTTP REST API & OpenAPI spec |

## Authentication

- **Type**: API key (requires a paid Wondercraft plan)
- **Header**: `X-API-KEY: {api_key}`
- **Get key**: Workspace Settings > API keys in Wondercraft Studio
- **Store safely**: Keep keys in an environment variable (`WONDERCRAFT_API_KEY`); never commit keys to a repository.

## MCP Server Setup

Wondercraft provides a hosted remote Streamable HTTP MCP server at `https://mcp.wondercraft.ai/mcp`.

### Claude Code

```bash
claude mcp add --transport http wondercraft https://mcp.wondercraft.ai/mcp
```

Pass the key as a header: add `--header "X-API-KEY: $WONDERCRAFT_API_KEY"` to the command above.

### Gemini CLI

```bash
gemini mcp add -s user --transport http --header 'X-API-KEY: $WONDERCRAFT_API_KEY' wondercraft https://mcp.wondercraft.ai/mcp
```

Keep the single quotes and `-s user`: Gemini CLI then stores the variable name instead of the key, outside your repository.

### Claude / ChatGPT Custom Connectors

- **Claude**: Settings > Connectors > Add custom connector > `https://mcp.wondercraft.ai/mcp`, then follow the API key steps in the docs

## Key MCP Tools

| Category | Read-Only Discovery (0 credits) | Billable Generation (async job) |
|----------|---------------------------------|---------------------------------|
| **Video B-roll** | `list_video_models`, `get_video_job` | `generate_video` (ByteDance Seedance, Kling, MiniMax Hailuo, Google Gemini, HeyGen Avatar) |
| **Keyframes** | `list_image_models`, `get_image_job` | `generate_image` (Nano Banana, FLUX, ByteDance Seedream) |
| **Music Underscore** | `list_music_models`, `search_music`, `get_music_job` | `generate_music` (Google Lyria, ElevenLabs Music) |
| **Sound Effects** | `list_sound_effect_models`, `get_sound_effect_job` | `generate_sound_effect` |
| **Voice Catalog** | `search_voices`, `list_voice_filters` | Studio Speech narration & custom brand voice cloning in Wondercraft Studio |

## Common Marketing & L&D Use Cases

| Use Case | Approach |
|----------|----------|
| **Remotion / HyperFrames audio layer** | Pair programmatic HTML/React visuals with generated music (`generate_music`), transition SFX (`generate_sound_effect`), and studio voiceover from one account instead of wiring 3-4 separate APIs |
| **Multi-hook paid-social variants** | Keep winning visual footage and swap opening voiceover hooks, accents, or languages rapidly |
| **Multilingual L&D & product explainers** | Combine consistent cloned brand voices with localized narration, captions, and subtle ducked underscores |
| **Keyframe-first AI B-roll** | Generate locked-style hero stills (`generate_image`), then animate (`generate_video`) to avoid visual drift |

## Recipe: Score a Remotion Launch Video

The soundtrack CLI reads a Remotion composition statically (it never runs your code), makes no network calls, and needs no account. It writes a cue sheet, captions and a render plan that an agent can then send to the MCP tools above.

```bash
git clone https://github.com/wondercraft-tycoon/wondercraft-soundtrack-skill
cd wondercraft-soundtrack-skill
node ./bin/wondercraft-soundtrack.mjs analyze \
  ./examples/remotion-product-launch/ProductLaunch.tsx \
  --out ./out
```

1. The CLI reads each `<Sequence from={...} durationInFrames={...}>` and flags narration faster than 2.6 words per second, so voiceover does not run past a scene cut.
2. `out/sound-cue-sheet.json` holds frame accurate voiceover and SFX cues and a music ducking envelope; `out/captions.srt` and `out/captions.vtt` hold the subtitles.
3. `out/SoundtrackTrack.tsx` is an audio mount to drop into the composition.
4. `out/mcp-render-plan.json` lists the `search_voices`, `generate_music` and `generate_sound_effect` calls for the agent to run (these are billable; the steps before this are free and offline).

Alternatives for the same job: record or license music and SFX yourself and place them with Remotion's `<Audio>`, or use a separate TTS and music API per track.

## Pricing & Docs

- **Docs**: [docs.wondercraft.ai/mcp-server](https://docs.wondercraft.ai/mcp-server)
- **Live Model Catalog**: [wondercraft.ai/ai-models](https://www.wondercraft.ai/ai-models)
- **Plans**: Check [wondercraft.ai/pricing](https://www.wondercraft.ai/pricing?ref=exp07_soundtrack_skill) for current credit tiers and API access.

## Relevant Skills

- video
- ad-creative
- social
