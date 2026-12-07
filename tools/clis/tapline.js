#!/usr/bin/env node

const rawArgs = process.argv.slice(2)
const API_KEY = process.env.TAPLINE_API_KEY
const BASE_URL = 'https://api.tapline.sh'
const USER_AGENT = 'marketingskills/tapline-cli'

function parseArgs(args) {
  const result = { _: [] }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg.startsWith('--')) {
      const key = arg.slice(2)
      const next = args[i + 1]
      if (next && !next.startsWith('--')) {
        result[key] = next
        i++
      } else {
        result[key] = true
      }
    } else {
      result._.push(arg)
    }
  }
  return result
}

const args = parseArgs(rawArgs)
const [cmd] = args._

if (!API_KEY && rawArgs.length > 0 && !args['dry-run']) {
  console.error(JSON.stringify({ error: 'TAPLINE_API_KEY environment variable required' }))
  process.exit(1)
}

function requestSignal() {
  const raw = args['timeout-ms'] ?? '120000'
  const ms = Number(raw)
  if (typeof raw !== 'string' || !/^\d+$/.test(raw) || !Number.isSafeInteger(ms) || ms < 1 || ms > 600000) {
    throw new Error('--timeout-ms must be an integer from 1 to 600000')
  }
  return AbortSignal.timeout(ms)
}

async function api(path) {
  const url = `${BASE_URL}${path}`
  if (args['dry-run']) {
    return { _dry_run: true, method: 'GET', url, headers: { 'X-API-Key': '***', 'User-Agent': USER_AGENT } }
  }
  const res = await fetch(url, { signal: requestSignal(), headers: { 'X-API-Key': API_KEY, 'User-Agent': USER_AGENT } })
  if (!res.ok) process.exitCode = 1
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    return { status: res.status, body: text }
  }
}

// Sorts the replay heatmap by value so the most-replayed segments come first.
function selectPeakSegments(payload, top) {
  if (!Array.isArray(payload?.heatmap)) return payload
  const peaks = [...payload.heatmap].sort((a, b) => b.value - a.value).slice(0, top)
  return { video_id: payload.video_id, segment_count: payload.heatmap.length, peaks }
}

async function main() {
  let result

  switch (cmd) {
    case 'heatmap': {
      const video = args.video
      if (typeof video !== 'string' || !video.trim()) { result = { error: '--video required (ID or URL)' }; break }
      const rawTop = args.top
      if (rawTop !== undefined && (typeof rawTop !== 'string' || !/^\d+$/.test(rawTop) || Number(rawTop) < 1 || Number(rawTop) > 100)) {
        result = { error: '--top must be an integer from 1 to 100' }; break
      }
      result = await api(`/v1/youtube/videos/${encodeURIComponent(video.trim())}/heatmap`)
      if (rawTop !== undefined && !result._dry_run) result = selectPeakSegments(result, Number(rawTop))
      break
    }

    case 'credits':
      result = await api('/v1/account/credits')
      break

    default:
      result = {
        error: 'Unknown command',
        usage: {
          heatmap: 'heatmap --video <id or URL> [--top <1-100>]',
          credits: 'credits',
          options: '--dry-run --timeout-ms <1-600000>',
        }
      }
  }

  if (result?.error && rawArgs.length > 0) process.exitCode = 1
  console.log(JSON.stringify(result, null, 2))
}

main().catch(err => {
  console.error(JSON.stringify({ error: err.message }))
  process.exit(1)
})
