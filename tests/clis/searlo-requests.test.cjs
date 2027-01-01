const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const cli = path.resolve(__dirname, '../../tools/clis/searlo.js')
// The stub echoes the request so tests can check URL, headers and body. A reply can be forced per test.
function run(args, { reply, status = 200, network = true, key = 'fixture-secret' } = {}) {
  const source = `global.fetch = async (url, options) => {
    if (!${network}) throw new Error('Unexpected network request');
    const echo = { url, method: options.method, key: options.headers['x-api-key'], body: options.body ? JSON.parse(options.body) : undefined };
    return new Response(JSON.stringify(${JSON.stringify(reply ?? null)} ?? echo), { status: ${status} });
  }; process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  const env = { PATH: process.env.PATH }
  if (key) env.SEARLO_API_KEY = key
  return spawnSync(process.execPath, ['-e', source], { encoding: 'utf8', timeout: 10000, env })
}
function output(result, status = 0) {
  assert.equal(result.status, status, result.stderr)
  return JSON.parse(result.stdout)
}
const BASE = 'https://api.searlo.tech/api/v1'

test('search and news send query, locale, paging and date window with the key header', () => {
  const search = output(run(['search', 'email marketing software', '--country', 'DE', '--language', 'de', '--limit', '5', '--page', '2', '--date', 'w2']))
  assert.equal(search.url, `${BASE}/search/web?q=email+marketing+software&gl=de&hl=de&limit=5&page=2&dateRestrict=w2`)
  assert.equal(search.method, 'GET')
  assert.equal(search.key, 'fixture-secret')
  assert.equal(output(run(['search', 'crm', '--fresh'])).url, `${BASE}/search/web?q=crm&cache=false`)
  assert.equal(output(run(['news', 'acme corp', '--date', 'd7'])).url, `${BASE}/search/news?q=acme+corp&dateRestrict=d7`)
})

test('serp maps pages, device and the AI Overview switch', () => {
  assert.equal(output(run(['serp', 'best crm', '--country', 'us', '--pages', '2'])).url, `${BASE}/serp?q=best+crm&gl=us&pages=2`)
  assert.equal(output(run(['serp', 'best crm', '--device', 'mobile', '--no-aio'])).url, `${BASE}/serp?q=best+crm&device=mobile&aioverview=false`)
})

test('overview tells a page without an AI Overview from one that was only partly read', () => {
  const rows = [
    { position: 1, title: 'Tested', url: 'https://www.example.com/tested', domain: 'example.com', label: 'Example' },
    { position: 2, title: 'Guide', url: 'https://blog.example.org/guide', domain: 'blog.example.org' },
  ]
  const read = (page, domain) => {
    const args = ['overview', 'best running shoes', ...(domain ? ['--domain', domain] : [])]
    return output(run(args, { reply: { success: true, organic: [], ...page } }))
  }
  // Not shown: neither a citation nor a lost one.
  assert.deepEqual(read({ aioverview: null }, 'example.com'), { query: 'best running shoes', state: 'not_shown', domain: 'example.com', cited: null, sources: [] })
  // Read in full: both answers are findings. A subdomain counts, a look-alike does not.
  const full = { aioverview: { text: 'A', complete: true, sources: rows } }
  assert.equal(read(full, 'example.com').cited, true)
  assert.equal(read(full, 'www.Example.org').cited, true)
  assert.equal(read(full, 'ample.com').cited, false)
  assert.equal(read(full, 'example.com').state, 'read_in_full')
  // Read in part: a listed source counts, a missing one stays open.
  const part = { aioverview: { text: 'A', complete: false, sources: rows } }
  assert.equal(read(part, 'example.com').cited, true)
  assert.equal(read(part, 'example.net').cited, null)
  assert.equal(read(part, 'example.net').state, 'read_in_part')
  assert.equal(read({ aioverview: { text: '', pending: true, complete: false, sources: [] } }, 'example.com').cited, null)
  // A source with an empty domain is a site we cannot name, so "not cited" is not proven.
  const nameless = { aioverview: { text: 'A', complete: true, sources: [...rows, { position: 3, title: 'Wrapped', url: 'https://redirect.example/x', domain: '' }] } }
  assert.equal(read(nameless, 'example.com').cited, true)
  assert.equal(read(nameless, 'example.net').cited, null)
  // The page's blocks were not read: null says nothing about the overview.
  assert.equal(read({ aioverview: null, blocksMissing: true }, 'example.com').state, 'not_read')
  assert.equal(read({}, 'example.com').state, 'not_read')
  // Without --domain: the state and the cited pages.
  assert.deepEqual(read(full), {
    query: 'best running shoes',
    state: 'read_in_full',
    sources: rows.map(({ position, title, url, domain }) => ({ position, title, url, domain })),
  })
})

test('overview sends one desktop results page and passes errors through', () => {
  const dry = output(run(['overview', 'best crm', '--domain', 'example.com', '--country', 'gb', '--fresh', '--dry-run'], { network: false }))
  assert.equal(dry.url, `${BASE}/serp?q=best+crm&gl=gb&cache=false`)
  const failed = { success: false, code: 'UPSTREAM_UNAVAILABLE', retryable: true, message: 'No usable results page' }
  assert.deepEqual(output(run(['overview', 'best crm', '--domain', 'example.com'], { reply: failed, status: 503 }), 1), failed)
})

test('ask routes to each AI engine; suggest takes language and limit; balance is a free GET', () => {
  for (const engine of ['chatgpt', 'copilot', 'gemini']) {
    const result = output(run(['ask', engine, 'best crm for startups', '--country', 'us']))
    assert.equal(result.url, `${BASE}/search/ai/${engine}?q=best+crm+for+startups&gl=us`)
  }
  assert.equal(output(run(['suggest', 'crm for', '--language', 'en', '--limit', '5'])).url, `${BASE}/search/suggestions?q=crm+for&hl=en&limit=5`)
  const balance = output(run(['balance']))
  assert.equal(balance.url, `${BASE}/credits/balance`)
  assert.equal(balance.method, 'GET')
})

test('invalid input fails before a billed request', () => {
  for (const args of [
    ['search'],
    ['search', 'q', '--country', 'USA'],
    ['search', 'q', '--limit', '11'],
    ['search', 'q', '--page', '4'],
    ['search', 'q', '--date', 'last_week'],
    ['serp', 'q', '--device', 'tablet'],
    ['serp', 'q', '--pages', '0'],
    ['serp', 'q', '--pages', '4'],
    ['overview'],
    ['overview', 'q', '--domain'],
    ['overview', 'q', '--domain', 'https://example.com/page'],
    ['ask', 'perplexity', 'q'],
    ['ask', 'chatgpt'],
    ['suggest'],
    ['unknown', 'q'],
  ]) {
    const result = run(args, { network: false })
    assert.equal(result.status, 1, args.join(' '))
    assert.doesNotMatch(result.stderr, /Unexpected network/)
  }
})

test('an API error envelope or HTTP failure exits 1 and keeps the payload', () => {
  const reply = { success: false, code: 'UNAUTHORIZED', message: 'Invalid or expired API key', errors: [] }
  assert.deepEqual(output(run(['balance'], { reply, status: 401 }), 1), reply)
  const capacity = { success: false, code: 'AT_CAPACITY', retryable: true, message: 'At capacity' }
  assert.deepEqual(output(run(['serp', 'q'], { reply: capacity, status: 429 }), 1), capacity)
})

test('a missing key fails, but help and dry runs work without one and hide the key', () => {
  const missing = run(['balance'], { key: null, network: false })
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /SEARLO_API_KEY/)
  const help = output(run([], { key: null, network: false }))
  assert.ok(help.usage)
  const dry = output(run(['serp', 'best crm', '--dry-run'], { key: null, network: false }))
  assert.equal(dry._dry_run, true)
  assert.equal(dry.headers['x-api-key'], '***')
  assert.equal(dry.url, `${BASE}/serp?q=best+crm`)
  assert.equal(output(run(['overview', 'best crm', '--dry-run'], { key: null, network: false }))._dry_run, true)
})
