#!/usr/bin/env node

// Novoads: video and image ads from a product photo. API reference: https://docs.novoads.ai
// video, image, captions and ads spend credits. Each one only asks the price until --confirm is added.

const { createHash } = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const rawArgs = process.argv.slice(2)
const API_KEY = process.env.NOVOADS_API_KEY?.trim()
const BASE_URL = 'https://api.novoads.ai/v1'
const USER_AGENT = 'marketingskills/novoads-cli'
const FILE_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm' }
const RUNNING = ['queued', 'running', 'finalizing']
const STOPPED = ['failed', 'blocked', 'canceled']
const COMMON = ['dry-run', 'timeout-ms']
const PAID = ['confirm', ...COMMON]
const OPTIONS = {
  me: COMMON,
  models: COMMON,
  upload: ['file', ...COMMON],
  video: ['prompt', 'image', 'model', 'seconds', 'aspect', 'idempotency-key', ...PAID],
  image: ['prompt', 'image', 'model', 'aspect', 'idempotency-key', ...PAID],
  captions: ['job', 'preset', 'lines', ...PAID],
  ads: ['query', 'media', 'country', 'count', ...PAID],
  job: ['id', 'wait', 'save', ...COMMON],
}
const USAGE = {
  me: 'me (the plan and the credits left)',
  models: 'models (every model, with its lengths, shapes and price)',
  upload: 'upload --file <photo or video> (returns the assetId)',
  video: 'video --prompt <text> [--image <assetId,assetId>] [--model muse-video-2] [--seconds 15] [--aspect 9:16] [--idempotency-key <text>] [--confirm]',
  image: 'image --prompt <text> [--image <assetId,assetId>] [--model gpt-image-2.6-flare] [--aspect 4:5] [--idempotency-key <text>] [--confirm]',
  captions: 'captions --job <jobId> [--preset tiktok-no-box] [--lines <[{"start":0,"end":1.5,"text":"Hi"}]>] [--confirm]',
  ads: 'ads --query <brand> [--media video|image|all, default video] [--country <two letters, or ALL>] [--count 1-20] [--confirm]',
  job: 'job --id <jobId> [--wait [seconds, default 100]] [--save <new file>]',
  options: '--dry-run --timeout-ms <1-600000>',
  credits: 'video, image, captions and ads return their price and make nothing until --confirm is added',
  again: 'the same video or image command within 24 hours returns its first job, a failed one too. For another take add --idempotency-key <new text>',
}

function parseArgs(args) {
  const result = { _: [] }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg.startsWith('--')) {
      const key = arg.slice(2)
      if (Object.hasOwn(result, key)) throw new Error(`--${key} was given twice`)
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

let args = { _: [] }
let timeoutMs
let httpStatus

function text(name, fallback) {
  const value = args[name] ?? fallback
  if (typeof value !== 'string' || !value.trim()) throw new Error(`--${name} required`)
  return value.trim()
}

function whole(name, fallback, max) {
  const raw = args[name] ?? fallback
  if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > max) throw new Error(`--${name} must be a whole number from 1 to ${max}`)
  return Number(raw)
}

function assetIds() {
  if (args.image === undefined) return undefined
  const ids = text('image').split(',').map(id => id.trim())
  if (ids.includes('')) throw new Error('--image has an empty assetId')
  return ids
}

async function api(method, route, body, extraHeaders = {}) {
  const headers = { 'Content-Type': 'application/json', 'User-Agent': USER_AGENT, ...extraHeaders }
  if (args['dry-run']) return { _dry_run: true, method, url: `${BASE_URL}${route}`, headers: { Authorization: '***', ...headers }, body }
  const res = await fetch(`${BASE_URL}${route}`, {
    method,
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { Authorization: `Bearer ${API_KEY}`, ...headers },
    body: body ? JSON.stringify(body) : undefined,
  })
  httpStatus = res.status
  if (!res.ok) process.exitCode = 1
  const raw = await res.text()
  try {
    return JSON.parse(raw)
  } catch {
    process.exitCode = 1
    return { status: res.status, body: raw }
  }
}

// POST /estimates takes the body of the call it prices, spends nothing and starts no job.
async function paid(kind, route, body, extraHeaders) {
  if (!args.confirm) {
    const price = await api('POST', '/estimates', { kind, ...body })
    if (price.credits === undefined) return price
    const next = price.sufficient ? 'Show the person this price. If they say yes, run the same command with --confirm.' : 'The balance does not cover it yet.'
    return { ...price, next: `Nothing was made and nothing was charged. ${next}` }
  }
  const answer = await api('POST', route, body, extraHeaders).catch(err => ({ error: err.message }))
  // After a timeout, a gateway's page or a 500 nobody knows whether the work was done and charged.
  const unclear = httpStatus === 500 || typeof answer.error === 'string' || typeof answer.body === 'string'
  if (!unclear) return answer
  const again = kind === 'competitor-ads' ? 'A second run is a new search, charged again.' : 'Run the same command again: it is not charged twice.'
  return { ...answer, next: `No clear answer came back, so this may have been made and charged. ${again}` }
}

// The key comes from the request itself, so the same command run twice within 24 hours is charged once.
// --idempotency-key is mixed into it: "take-2" is another take of this request, never another ad's job.
function idempotency(route, body) {
  const take = args['idempotency-key'] === undefined ? '' : text('idempotency-key')
  return { 'Idempotency-Key': createHash('sha256').update(route + JSON.stringify(body) + take).digest('hex') }
}

async function upload(file) {
  const contentType = FILE_TYPES[path.extname(file).toLowerCase()]
  if (!contentType) throw new Error(`--file must end in ${Object.keys(FILE_TYPES).join(', ')}`)
  const bytes = fs.readFileSync(file)
  const slot = await api('POST', '/uploads', { contentType, sizeBytes: bytes.length })
  if (!slot.uploadUrl) return slot
  // The address is signed, so the API key doesn't go with the file.
  const put = await fetch(slot.uploadUrl, { method: slot.method, signal: AbortSignal.timeout(timeoutMs), headers: slot.headers, body: bytes })
  if (!put.ok) return { error: `The file was not stored (HTTP ${put.status}). Run the command again.` }
  return { assetId: slot.assetId, file, sizeBytes: bytes.length }
}

async function follow(id, seconds) {
  const until = Date.now() + seconds * 1000
  for (;;) {
    const job = await api('GET', `/generations/${encodeURIComponent(id)}`)
    if (!RUNNING.includes(job.status) || Date.now() + 10000 > until) return job
    await new Promise(resolve => setTimeout(resolve, 10000))
  }
}

async function save(job, file) {
  const links = job.images?.length ? job.images.map(image => image.url) : [job.outputUrl]
  const { dir, name, ext } = path.parse(file)
  const files = links.map((_, i) => (i ? path.join(dir, `${name}-${i + 1}${ext}`) : file))
  for (const [i, link] of links.entries()) {
    const res = await fetch(link, { signal: AbortSignal.timeout(timeoutMs) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    fs.writeFileSync(files[i], Buffer.from(await res.arrayBuffer()), { flag: 'wx' })
  }
  return files
}

async function main() {
  args = parseArgs(rawArgs)
  const [cmd, stray] = args._
  if (!cmd || args.help) return { usage: USAGE }
  if (!Object.hasOwn(OPTIONS, cmd)) return { error: 'Unknown command', usage: USAGE }
  if (stray !== undefined) throw new Error(`Unexpected "${stray}". Put a value with spaces in quotes`)
  const unknown = Object.keys(args).find(key => key !== '_' && !OPTIONS[cmd].includes(key))
  if (unknown) throw new Error(`${cmd} has no --${unknown} option`)
  for (const flag of ['confirm', 'dry-run']) if (![undefined, true].includes(args[flag])) throw new Error(`--${flag} takes no value`)
  timeoutMs = whole('timeout-ms', '120000', 600000)
  // Node prints a header it can't send, so a key with a line break in it never gets that far.
  if (!args['dry-run'] && !/^[\x21-\x7e]+$/.test(API_KEY ?? '')) throw new Error('NOVOADS_API_KEY environment variable required: one key, with no space or line break in it')

  switch (cmd) {
    case 'me':
    case 'models':
      return api('GET', `/${cmd}`)
    case 'upload':
      return upload(text('file'))
    case 'video': {
      const body = { model: text('model', 'muse-video-2'), prompt: text('prompt'), durationSeconds: whole('seconds', '15', 60), aspectRatio: text('aspect', '9:16'), referenceAssetIds: assetIds() }
      return paid('video', '/videos', body, idempotency('/videos', body))
    }
    case 'image': {
      const body = { model: text('model', 'gpt-image-2.6-flare'), prompt: text('prompt'), aspectRatio: text('aspect', '4:5'), referenceAssetIds: assetIds() }
      return paid('image', '/images', body, idempotency('/images', body))
    }
    case 'captions': {
      let lines
      if (args.lines !== undefined) {
        try { lines = JSON.parse(text('lines')) } catch { throw new Error('--lines must be a JSON array') }
      }
      return paid('caption', '/captions', { jobId: text('job'), preset: text('preset', 'tiktok-no-box'), lines })
    }
    case 'ads':
      return paid('competitor-ads', '/competitor-ads', { query: text('query'), mediaType: text('media', 'video'), country: args.country === undefined ? undefined : text('country'), count: args.count === undefined ? undefined : whole('count', '', 20) })
    case 'job': {
      const file = args.save === undefined ? null : path.resolve(text('save'))
      if (file && !path.extname(file)) throw new Error('--save takes a file name with its ending, such as ad.mp4')
      if (file && fs.existsSync(file)) throw new Error(`${file} is already there. Choose a new name`)
      if (file && !fs.existsSync(path.dirname(file))) throw new Error(`There is no folder ${path.dirname(file)}`)
      const job = await follow(text('id'), args.wait === undefined ? 0 : args.wait === true ? 100 : whole('wait', '', 3600))
      if (STOPPED.includes(job.status)) process.exitCode = 1
      if (RUNNING.includes(job.status)) {
        if (file) process.exitCode = 1
        return { ...job, next: 'Not finished yet. Run the same command again.' }
      }
      if (!file || job.status !== 'succeeded') return job
      try {
        return { ...job, saved: await save(job, file) }
      } catch (err) {
        return { ...job, error: `The job is finished, but its file was not saved: ${err.message}. Run the same command again.` }
      }
    }
  }
}

main().then(result => {
  if (result.error) process.exitCode = 1
  console.log(JSON.stringify(result, null, 2))
}).catch(err => {
  console.error(JSON.stringify({ error: err.message }))
  process.exit(1)
})
