#!/usr/bin/env node

const rawArgs = process.argv.slice(2)
const API_KEY = process.env.SEARLO_API_KEY
const BASE_URL = 'https://api.searlo.tech/api/v1'
const AI_ENGINES = ['chatgpt', 'copilot', 'gemini']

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
const [cmd, ...rest] = args._

if (!API_KEY && rawArgs.length > 0 && !args['dry-run']) {
  console.error(JSON.stringify({ error: 'SEARLO_API_KEY environment variable required' }))
  process.exit(1)
}

function requestSignal(defaultMs) {
  const raw = args['timeout-ms'] ?? String(defaultMs)
  const ms = Number(raw)
  if (typeof raw !== 'string' || !/^\d+$/.test(raw) || !Number.isSafeInteger(ms) || ms < 1 || ms > 600000) {
    throw new Error('--timeout-ms must be an integer from 1 to 600000')
  }
  return AbortSignal.timeout(ms)
}

async function api(method, path, { query, body, timeoutMs = 60000 } = {}) {
  const qs = query ? new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined)).toString() : ''
  const url = `${BASE_URL}${path}${qs ? `?${qs}` : ''}`
  if (args['dry-run']) {
    return { _dry_run: true, method, url, headers: { 'x-api-key': '***', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body || undefined }
  }
  const headers = { 'x-api-key': API_KEY }
  if (body) headers['Content-Type'] = 'application/json'
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: requestSignal(timeoutMs) })
  if (!res.ok) process.exitCode = 1
  const text = await res.text()
  try {
    const payload = JSON.parse(text)
    // Errors come back as { success: false, code, message } with a stable code.
    if (payload?.success === false) process.exitCode = 1
    return payload
  } catch {
    return { status: res.status, body: text }
  }
}

// Each validator returns the value to send, undefined when the flag is absent, or throws with a message.
function country() {
  const raw = args.country
  if (raw === undefined) return undefined
  if (typeof raw !== 'string' || !/^[A-Za-z]{2}$/.test(raw)) throw new Error('--country must be a two-letter country code, for example us')
  return raw.toLowerCase()
}

function language() {
  const raw = args.language
  if (raw === undefined) return undefined
  if (typeof raw !== 'string' || !/^[A-Za-z]{2}(-[A-Za-z]{2})?$/.test(raw)) throw new Error('--language must be a language code, for example en or pt-BR')
  return raw
}

function intFlag(name, min, max) {
  const raw = args[name]
  if (raw === undefined) return undefined
  const n = Number(raw)
  if (typeof raw !== 'string' || !/^\d+$/.test(raw) || n < min || n > max) throw new Error(`--${name} must be an integer from ${min} to ${max}`)
  return String(n)
}

function dateWindow() {
  const raw = args.date
  if (raw === undefined) return undefined
  if (typeof raw !== 'string' || !/^[dwmy]\d{1,3}$/.test(raw)) throw new Error('--date must look like d7, w2, m1 or y1')
  return raw
}

function text(label) {
  const value = rest.join(' ').trim()
  if (!value) throw new Error(`${label} required`)
  return value
}

function fresh() {
  return args.fresh ? 'false' : undefined
}

async function main() {
  let result

  switch (cmd) {
    case 'search':
      result = await api('GET', '/search/web', { query: { q: text('<query>'), gl: country(), hl: language(), limit: intFlag('limit', 1, 10), page: intFlag('page', 1, 11), dateRestrict: dateWindow(), cache: fresh() } })
      break

    case 'serp': {
      const device = args.device
      if (device !== undefined && !['desktop', 'mobile'].includes(device)) throw new Error('--device must be desktop or mobile')
      result = await api('GET', '/serp', {
        query: { q: text('<query>'), gl: country(), hl: language(), page: intFlag('page', 1, 100), pages: intFlag('pages', 1, 10), device, aioverview: args['no-aio'] ? 'false' : undefined, cache: fresh() },
        timeoutMs: 120000,
      })
      break
    }

    case 'rank': {
      const domain = args.domain
      if (typeof domain !== 'string' || domain.length < 3) throw new Error('--domain required, for example example.com')
      const depth = intFlag('depth', 10, 100)
      const body = { keyword: text('<keyword>'), domain }
      if (depth) body.depth = Number(depth)
      const gl = country()
      const hl = language()
      if (gl) body.gl = gl
      if (hl) body.hl = hl
      if (args.fresh) body.cache = false
      result = await api('POST', '/rankings/check', { body, timeoutMs: 180000 })
      break
    }

    case 'rank-history': {
      const domain = args.domain
      if (typeof domain !== 'string' || domain.length < 3) throw new Error('--domain required, for example example.com')
      const keyword = typeof args.keyword === 'string' ? args.keyword : undefined
      result = await api('GET', '/rankings/history', { query: { domain, keyword, gl: country(), limit: intFlag('limit', 1, 1000) } })
      break
    }

    case 'ask': {
      const [engine, ...words] = rest
      if (!AI_ENGINES.includes(engine)) throw new Error(`Unknown engine. Use: ${AI_ENGINES.join(', ')}`)
      const prompt = words.join(' ').trim()
      if (!prompt) throw new Error('<prompt> required')
      result = await api('GET', `/search/ai/${engine}`, { query: { q: prompt, gl: country(), hl: language(), cache: fresh() }, timeoutMs: 180000 })
      break
    }

    case 'suggest':
      result = await api('GET', '/search/suggestions', { query: { q: text('<partial query>'), hl: language(), limit: intFlag('limit', 1, 10) } })
      break

    case 'news':
      result = await api('GET', '/search/news', { query: { q: text('<query>'), gl: country(), hl: language(), limit: intFlag('limit', 1, 10), page: intFlag('page', 1, 100), dateRestrict: dateWindow(), cache: fresh() } })
      break

    case 'balance':
      result = await api('GET', '/credits/balance')
      break

    default:
      result = {
        error: 'Unknown command',
        usage: {
          search: 'search <query> [--country us] [--language en] [--limit 1-10] [--page 1-11] [--date d7|w2|m1|y1] [--fresh]',
          serp: 'serp <query> [--country us] [--language en] [--page 1-100] [--pages 1-10] [--device desktop|mobile] [--no-aio] [--fresh]',
          rank: 'rank <keyword> --domain <example.com> [--depth 10-100] [--country us] [--language en] [--fresh]',
          'rank-history': 'rank-history --domain <example.com> [--keyword <keyword>] [--country us] [--limit 1-1000]',
          ask: 'ask <chatgpt|copilot|gemini> <prompt> [--country us] [--language en] [--fresh]',
          suggest: 'suggest <partial query> [--language en] [--limit 1-10]',
          news: 'news <query> [--country us] [--language en] [--limit 1-10] [--page 1-100] [--date d7|w2|m1|y1] [--fresh]',
          balance: 'balance',
          options: '--dry-run (print the request, key masked, no network) --timeout-ms <1-600000>',
        },
      }
  }

  if (result?.error && rawArgs.length > 0) process.exitCode = 1
  console.log(JSON.stringify(result, null, 2))
}

main().catch(err => {
  console.error(JSON.stringify({ error: err.message }))
  process.exit(1)
})
