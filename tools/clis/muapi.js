#!/usr/bin/env node

// MuAPI: one API key for hosted image, video, audio and lip-sync models.
// Jobs are async: submit to /api/v1/{endpoint}, then poll /api/v1/predictions/{id}/result.

const rawArgs = process.argv.slice(2)
const API_KEY = process.env.MUAPI_API_KEY
const HOST = 'https://api.muapi.ai'
const BASE_URL = `${HOST}/api/v1`
const SLUG = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const SUCCESS = new Set(['completed', 'succeeded', 'success'])
const FAILURE = new Set(['failed', 'error', 'cancelled', 'canceled'])

function parseArgs(args) {
  const result = { _: [] }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg.startsWith('--')) {
      const key = arg.slice(2)
      const next = args[i + 1]
      if (next !== undefined && !next.startsWith('--')) {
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
const [cmd, target] = args._
// The OpenAPI spec is public, so endpoint discovery works without a key.
const NEEDS_KEY = !['endpoints', 'schema'].includes(cmd)

if (!API_KEY && rawArgs.length > 0 && NEEDS_KEY && !args['dry-run']) {
  console.error(JSON.stringify({ error: 'MUAPI_API_KEY environment variable required' }))
  process.exit(1)
}

function intOption(name, fallback, min, max) {
  const raw = args[name] ?? String(fallback)
  const n = Number(raw)
  if (typeof raw !== 'string' || !/^\d+$/.test(raw) || !Number.isSafeInteger(n) || n < min || n > max) {
    throw new Error(`--${name} must be an integer from ${min} to ${max}`)
  }
  return n
}

function requestSignal() {
  return AbortSignal.timeout(intOption('timeout-ms', 120000, 1, 600000))
}

async function readBody(res) {
  if (!res.ok) process.exitCode = 1
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    return { status: res.status, body: text }
  }
}

async function api(method, url, body) {
  if (args['dry-run']) {
    return { _dry_run: true, method, url, headers: { 'x-api-key': '***', 'Content-Type': 'application/json' }, body: body || undefined }
  }
  const headers = { 'Content-Type': 'application/json' }
  if (API_KEY) headers['x-api-key'] = API_KEY
  const res = await fetch(url, { signal: requestSignal(), method, headers, body: body ? JSON.stringify(body) : undefined })
  return readBody(res)
}

// Builds the request body from --params (a JSON object) plus the common flags, which win.
function buildPayload() {
  let payload = {}
  if (args.params !== undefined) {
    if (typeof args.params !== 'string') throw new Error('--params must be a JSON object')
    try {
      payload = JSON.parse(args.params)
    } catch {
      throw new Error('--params must be valid JSON')
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('--params must be a JSON object')
  }
  for (const [flag, field] of [['prompt', 'prompt'], ['aspect-ratio', 'aspect_ratio'], ['image-url', 'image_url'], ['video-url', 'video_url'], ['audio-url', 'audio_url'], ['resolution', 'resolution']]) {
    if (args[flag] === undefined) continue
    if (typeof args[flag] !== 'string' || !args[flag].trim()) throw new Error(`--${flag} needs a value`)
    payload[field] = args[flag]
  }
  if (args.duration !== undefined) payload.duration = intOption('duration', 5, 1, 600)
  if (Object.keys(payload).length === 0) throw new Error('Give --prompt or --params with the model inputs')
  return payload
}

function checkSlug(value, label) {
  if (typeof value !== 'string' || !SLUG.test(value)) throw new Error(`${label} required (letters, numbers, dot, dash, underscore)`)
  return value
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function waitFor(requestId) {
  const interval = intOption('interval-ms', 3000, 0, 60000)
  const maxPolls = intOption('max-polls', 200, 1, 2000)
  let last
  for (let i = 0; i < maxPolls; i++) {
    if (i > 0 || interval) await sleep(interval)
    last = await api('GET', `${BASE_URL}/predictions/${requestId}/result`)
    if (process.exitCode === 1) return last
    const status = String(last?.status || '').toLowerCase()
    if (SUCCESS.has(status)) return last
    if (FAILURE.has(status)) { process.exitCode = 1; return last }
  }
  process.exitCode = 1
  return { error: `Still running after ${maxPolls} polls. Check again with: result ${requestId}`, request_id: requestId, last }
}

async function loadSpec() {
  const spec = await api('GET', `${HOST}/openapi.json`)
  if (spec?._dry_run || process.exitCode === 1) return { spec, ok: false }
  return { spec, ok: true }
}

function resolveRef(spec, schema, depth = 0) {
  if (!schema || typeof schema !== 'object' || depth > 8) return schema
  if (schema.$ref) {
    const parts = schema.$ref.replace(/^#\//, '').split('/')
    return resolveRef(spec, parts.reduce((node, key) => node?.[key], spec), depth + 1)
  }
  if (schema.properties) {
    const properties = {}
    for (const [k, v] of Object.entries(schema.properties)) properties[k] = resolveRef(spec, v, depth + 1)
    return { ...schema, properties }
  }
  return schema
}

async function main() {
  let result

  switch (cmd) {
    case 'generate': {
      const endpoint = checkSlug(target, 'generate <endpoint>')
      const submitted = await api('POST', `${BASE_URL}/${endpoint}`, buildPayload())
      const requestId = submitted?.request_id || submitted?.id
      if (!args.wait || args['dry-run'] || process.exitCode === 1 || !requestId) { result = submitted; break }
      checkSlug(String(requestId), 'request id')
      result = await waitFor(requestId)
      break
    }

    case 'result':
      result = await api('GET', `${BASE_URL}/predictions/${checkSlug(target, 'result <request_id>')}/result`)
      break

    case 'wait': {
      const requestId = checkSlug(target, 'wait <request_id>')
      if (args['dry-run']) { result = await api('GET', `${BASE_URL}/predictions/${requestId}/result`); break }
      result = await waitFor(requestId)
      break
    }

    case 'estimate': {
      const endpoint = checkSlug(target, 'estimate <endpoint>')
      result = await api('POST', `${BASE_URL}/models/${endpoint}/estimate-cost`, buildPayload())
      break
    }

    case 'upload': {
      const file = args.file
      if (typeof file !== 'string' || !file.trim()) { result = { error: '--file <path> required' }; break }
      const fs = require('node:fs')
      const path = require('node:path')
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { result = { error: `No such file: ${file}` }; break }
      const url = `${BASE_URL}/upload_file`
      if (args['dry-run']) {
        result = { _dry_run: true, method: 'POST', url, headers: { 'x-api-key': '***' }, body: { file: path.basename(file), bytes: fs.statSync(file).size } }
        break
      }
      const form = new FormData()
      form.append('file', new Blob([fs.readFileSync(file)]), path.basename(file))
      const res = await fetch(url, { signal: requestSignal(), method: 'POST', headers: { 'x-api-key': API_KEY }, body: form })
      result = await readBody(res)
      break
    }

    case 'balance':
      result = await api('GET', `${BASE_URL}/account/balance`)
      break

    case 'endpoints': {
      const { spec, ok } = await loadSpec()
      if (!ok) { result = spec; break }
      const filter = typeof args.filter === 'string' ? args.filter.toLowerCase() : ''
      result = Object.entries(spec?.paths || {})
        .filter(([p, ops]) => p.startsWith('/api/v1/') && ops?.post && !p.includes('{'))
        .map(([p, ops]) => ({ endpoint: p.slice('/api/v1/'.length), summary: ops.post.summary || undefined }))
        .filter((e) => !filter || e.endpoint.toLowerCase().includes(filter) || String(e.summary || '').toLowerCase().includes(filter))
      break
    }

    case 'schema': {
      const endpoint = checkSlug(target, 'schema <endpoint>')
      const { spec, ok } = await loadSpec()
      if (!ok) { result = spec; break }
      const op = spec?.paths?.[`/api/v1/${endpoint}`]?.post
      if (!op) { result = { error: `No POST /api/v1/${endpoint} in the OpenAPI spec. Run: endpoints --filter <text>` }; break }
      const schema = op.requestBody?.content?.['application/json']?.schema
      result = { endpoint, summary: op.summary, schema: resolveRef(spec, schema) }
      break
    }

    default:
      result = {
        error: 'Unknown command',
        usage: {
          generate: 'generate <endpoint> [--prompt <text>] [--aspect-ratio 16:9] [--image-url <url>] [--video-url <url>] [--audio-url <url>] [--duration <s>] [--resolution <r>] [--params <json>] [--wait]',
          result: 'result <request_id>',
          wait: 'wait <request_id> [--interval-ms 3000] [--max-polls 200]',
          estimate: 'estimate <endpoint> [same inputs as generate]',
          upload: 'upload --file <path>',
          balance: 'balance',
          endpoints: 'endpoints [--filter <text>]   (no key needed)',
          schema: 'schema <endpoint>   (no key needed)',
          options: '--dry-run --timeout-ms <1-600000>',
          examples: [
            'generate flux-dev-image --prompt "flat-lay of a coffee bag on linen" --params \'{"width":1024,"height":1024}\' --wait',
            'generate kling-v3.0-pro-text-to-video --prompt "slow push-in on a running shoe" --aspect-ratio 9:16 --duration 5 --wait',
          ],
        },
      }
  }

  if (result?.error && rawArgs.length > 0) process.exitCode = 1
  console.log(JSON.stringify(result, null, 2))
}

main().catch((err) => {
  console.error(JSON.stringify({ error: err.message }))
  process.exit(1)
})
