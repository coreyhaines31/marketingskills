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

test('rank posts a JSON body; history and balance are GET routes', () => {
  const rank = output(run(['rank', 'project management software', '--domain', 'example.com', '--depth', '30', '--country', 'gb']))
  assert.equal(rank.url, `${BASE}/rankings/check`)
  assert.equal(rank.method, 'POST')
  assert.deepEqual(rank.body, { keyword: 'project management software', domain: 'example.com', depth: 30, gl: 'gb' })
  assert.deepEqual(output(run(['rank', 'crm', '--domain', 'example.com', '--fresh'])).body, { keyword: 'crm', domain: 'example.com', cache: false })
  assert.equal(output(run(['rank-history', '--domain', 'example.com', '--keyword', 'crm'])).url, `${BASE}/rankings/history?domain=example.com&keyword=crm`)
  assert.equal(output(run(['balance'])).url, `${BASE}/credits/balance`)
})

test('ask routes to each AI engine; suggest takes language and limit', () => {
  for (const engine of ['chatgpt', 'copilot', 'gemini']) {
    const result = output(run(['ask', engine, 'best crm for startups', '--country', 'us']))
    assert.equal(result.url, `${BASE}/search/ai/${engine}?q=best+crm+for+startups&gl=us`)
  }
  assert.equal(output(run(['suggest', 'crm for', '--language', 'en', '--limit', '5'])).url, `${BASE}/search/suggestions?q=crm+for&hl=en&limit=5`)
})

test('invalid input fails before a billed request', () => {
  for (const args of [
    ['search'],
    ['search', 'q', '--country', 'USA'],
    ['search', 'q', '--limit', '11'],
    ['search', 'q', '--date', 'last_week'],
    ['serp', 'q', '--device', 'tablet'],
    ['serp', 'q', '--pages', '0'],
    ['rank', 'q'],
    ['rank', 'q', '--domain', 'example.com', '--depth', '5'],
    ['rank-history'],
    ['ask', 'perplexity', 'q'],
    ['ask', 'chatgpt'],
    ['suggest'],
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
})
