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

function requestSignal(fallback) {
  const raw = args['timeout-ms'] ?? String(fallback)
  const value = Number(raw)
  if (typeof raw !== 'string' || !/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < 1 || value > 600000) {
    throw new Error('--timeout-ms: give an integer from 1 to 600000')
  }
  return AbortSignal.timeout(value)
}

async function api(path, { query, timeout = 60000 } = {}) {
  const qs = query ? new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined)).toString() : ''
  const url = `${BASE_URL}${path}${qs ? `?${qs}` : ''}`
  if (args['dry-run']) {
    return { _dry_run: true, method: 'GET', url, headers: { 'x-api-key': '***' } }
  }
  const res = await fetch(url, { method: 'GET', headers: { 'x-api-key': API_KEY }, signal: requestSignal(timeout) })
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

function domainFlag() {
  const raw = args.domain
  if (raw === undefined) return undefined
  if (typeof raw !== 'string' || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(raw)) throw new Error('--domain must be a bare domain, for example example.com')
  return raw.toLowerCase().replace(/^www\./, '')
}

function text(label) {
  const value = rest.join(' ').trim()
  if (!value) throw new Error(`${label} required`)
  return value
}

function fresh() {
  return args.fresh ? 'false' : undefined
}

// What one results page says about its AI Overview. `null` means the page showed none. `complete: false` means it
// was shown and only part of it was read, so a domain missing from its sources may still be cited.
function readOverview(page, query, wanted) {
  const overview = page.aioverview
  const sources = (overview?.sources ?? []).map(({ position, title, url, domain }) => ({ position, title, url, domain }))
  let state = 'read_in_full'
  if (page.blocksMissing || overview === undefined) state = 'not_read'
  else if (overview === null) state = 'not_shown'
  else if (overview.complete !== true) state = 'read_in_part'
  if (!wanted) return { query, state, sources }
  const listed = sources.some(({ domain }) => domain === wanted || Boolean(domain?.endsWith(`.${wanted}`)))
  // A source whose redirect was not followed has an empty domain: the site behind it is not known.
  const conclusive = state === 'read_in_full' && sources.every(({ domain }) => domain)
  // true and false are findings. null means this page cannot answer the question.
  const cited = listed || (conclusive ? false : null)
  return { query, state, domain: wanted, cited, sources }
}

async function main() {
  let result

  switch (cmd) {
    case 'search':
      result = await api('/search/web', { query: { q: text('<query>'), gl: country(), hl: language(), limit: intFlag('limit', 1, 10), page: intFlag('page', 1, 3), dateRestrict: dateWindow(), cache: fresh() } })
      break

    case 'serp': {
      const device = args.device
      if (device !== undefined && !['desktop', 'mobile'].includes(device)) throw new Error('--device must be desktop or mobile')
      result = await api('/serp', {
        query: { q: text('<query>'), gl: country(), hl: language(), pages: intFlag('pages', 1, 3), device, aioverview: args['no-aio'] ? 'false' : undefined, cache: fresh() },
        timeout: 120000,
      })
      break
    }

    case 'overview': {
      const query = text('<query>')
      const domain = domainFlag()
      const page = await api('/serp', { query: { q: query, gl: country(), hl: language(), cache: fresh() }, timeout: 120000 })
      // A dry run, an error envelope and a body that is not JSON go out as they came.
      result = page?.success === true ? readOverview(page, query, domain) : page
      break
    }

    case 'ask': {
      const [engine, ...words] = rest
      if (!AI_ENGINES.includes(engine)) throw new Error(`Unknown engine. Use: ${AI_ENGINES.join(', ')}`)
      const prompt = words.join(' ').trim()
      if (!prompt) throw new Error('<prompt> required')
      result = await api(`/search/ai/${engine}`, { query: { q: prompt, gl: country(), hl: language(), cache: fresh() }, timeout: 180000 })
      break
    }

    case 'suggest':
      result = await api('/search/suggestions', { query: { q: text('<partial query>'), hl: language(), limit: intFlag('limit', 1, 10) } })
      break

    case 'news':
      result = await api('/search/news', { query: { q: text('<query>'), gl: country(), hl: language(), limit: intFlag('limit', 1, 10), page: intFlag('page', 1, 3), dateRestrict: dateWindow(), cache: fresh() } })
      break

    case 'balance':
      result = await api('/credits/balance')
      break

    default:
      result = {
        error: 'Unknown command',
        usage: {
          search: 'search <query> [--country us] [--language en] [--limit 1-10] [--page 1-3] [--date d7|w2|m1|y1] [--fresh]',
          serp: 'serp <query> [--country us] [--language en] [--pages 1-3] [--device desktop|mobile] [--no-aio] [--fresh]',
          overview: 'overview <query> [--domain example.com] [--country us] [--language en] [--fresh]',
          ask: 'ask <chatgpt|copilot|gemini> <prompt> [--country us] [--language en] [--fresh]',
          suggest: 'suggest <partial query> [--language en] [--limit 1-10]',
          news: 'news <query> [--country us] [--language en] [--limit 1-10] [--page 1-3] [--date d7|w2|m1|y1] [--fresh]',
          balance: 'balance',
          options: {
            '--dry-run': 'print the request with the key masked, no network',
            '--timeout-ms': '1-600000',
          },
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
