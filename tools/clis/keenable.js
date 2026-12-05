#!/usr/bin/env node

// Standalone Node 18+ client for the Keenable REST API (search and fetch). No dependencies.
const rawArgs = process.argv.slice(2)
const BASE_URL = 'https://api.keenable.ai'
const KEY = process.env.KEENABLE_API_KEY

const usage = {
  search: 'search [query | --query <text>] [--mode pro|realtime] [--max-results <1-50>] [--site <domain>] [--exclude-domains <a.com,b.com>] [--published-after <ISO date or 30d>]',
  fetch: 'fetch --urls <url1,url2> [--max-chars <n>] [--max-age-hours <0-720>]',
  options: '--keyless (use the public tier, no key) --timeout-ms <1-600000> (default 120000) --dry-run --help',
  authentication: 'Set KEENABLE_API_KEY to send it as X-API-Key. With no key the CLI stops, unless you pass --keyless to use the public tier (lower hourly rate limit).'
}

function parseArgs(argv) {
  const args = { _: [] }
  const values = new Set(['query', 'mode', 'max-results', 'site', 'exclude-domains', 'published-after', 'urls', 'max-chars', 'max-age-hours', 'timeout-ms'])
  const flags = new Set(['help', 'dry-run', 'keyless'])
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (!arg.startsWith('--')) { args._.push(arg); continue }
    const name = arg.slice(2)
    if (Object.hasOwn(args, name)) throw new Error(`Duplicate option --${name}`)
    if (flags.has(name)) args[name] = true
    else if (values.has(name)) {
      const value = argv[++i]
      if (!value || value.startsWith('--') || !value.trim()) throw new Error(`--${name} requires a value`)
      args[name] = value
    } else throw new Error(`Unknown option ${arg}`)
  }
  return args
}

function integer(args, name, min, max) {
  const raw = args[name]
  if (raw === undefined) return undefined
  const n = Number(raw)
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(n) || n < min || n > max) throw new Error(`--${name} must be an integer from ${min} to ${max}`)
  return n
}

function buildRequest(args) {
  const [command, ...rest] = args._
  if (!['search', 'fetch'].includes(command)) throw new Error('Unknown command; use --help')
  if (command === 'search') {
    if (args.urls || args['max-chars'] || args['max-age-hours']) throw new Error('Fetch options require fetch')
    if (args.query && rest.length) throw new Error('Use --query or a positional query')
    const query = args.query || rest.join(' ')
    if (!query.trim()) throw new Error('search requires a nonempty query')
    const body = { query }
    if (args.mode !== undefined) {
      if (!['pro', 'realtime'].includes(args.mode)) throw new Error('--mode must be pro or realtime')
      body.mode = args.mode
    }
    const max = integer(args, 'max-results', 1, 50)
    if (max !== undefined) body.max_results = max
    if (args.site) body.site = args.site
    if (args['exclude-domains']) body.exclude_domains = args['exclude-domains'].split(',').map(s => s.trim()).filter(Boolean)
    if (args['published-after']) body.published_after = args['published-after']
    return { path: '/v1/search', body }
  }
  if (args.query || rest.length || args.mode || args['max-results'] || args.site || args['exclude-domains'] || args['published-after']) throw new Error('fetch requires --urls and takes no search options')
  const urls = (args.urls || '').split(',').map(s => s.trim())
  if (!urls.length || urls.length > 20 || urls.some(s => {
    try { const u = new URL(s); return !['http:', 'https:'].includes(u.protocol) || !!u.username || !!u.password } catch { return true }
  })) throw new Error('--urls requires one to twenty HTTP(S) URLs without credentials')
  const body = { urls }
  const maxChars = integer(args, 'max-chars', 1, 1000000)
  if (maxChars !== undefined) body.content = { max_chars: maxChars }
  const age = integer(args, 'max-age-hours', 0, 720)
  if (age !== undefined) body.retrieval = { max_age_hours: age }
  return { path: '/v1/fetch', body }
}

async function main() {
  const args = parseArgs(rawArgs)
  if (!rawArgs.length || args.help) { console.log(JSON.stringify({ usage }, null, 2)); return }
  const timeout = integer(args, 'timeout-ms', 1, 600000) ?? 120000
  const { path, body } = buildRequest(args)
  if (KEY !== undefined && (!KEY.trim() || /\s/.test(KEY))) throw new Error('KEENABLE_API_KEY must be a nonempty token or unset')
  const keyless = KEY === undefined
  if (keyless && !args.keyless) throw new Error('KEENABLE_API_KEY is not set. Set it, or pass --keyless to use the public tier (lower hourly rate limit)')
  if (!keyless && args.keyless) throw new Error('--keyless cannot be combined with KEENABLE_API_KEY; unset the key to use the public tier')
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Keenable-Title': 'marketingskills' }
  if (!keyless) headers['X-API-Key'] = KEY
  const url = `${BASE_URL}${path}${keyless ? '/public' : ''}`
  if (args['dry-run']) {
    console.log(JSON.stringify({ _dry_run: true, method: 'POST', url, headers: { ...headers, ...(keyless ? {} : { 'X-API-Key': '***' }) }, body, timeout_ms: timeout }, null, 2))
    return
  }
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), redirect: 'manual', signal: AbortSignal.timeout(timeout) })
  if (!res.ok) process.exitCode = 1
  const text = await res.text()
  try { console.log(JSON.stringify(JSON.parse(text), null, 2)) } catch { console.log(JSON.stringify({ status: res.status, body: text })) }
}

main().catch(err => {
  const message = KEY ? err.message.split(KEY).join('***') : err.message
  console.error(JSON.stringify({ error: message }))
  process.exitCode = 1
})
