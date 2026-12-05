const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')
const cli = path.resolve(__dirname, '../../tools/clis/keenable.js')
// Synthetic responses, not retained provider captures.
function run(args, extra = {}, network = true) {
  const script = `global.fetch = async (url, options) => {
    if (!${network}) throw new Error('Unexpected network request');
    return { ok: true, status: 200, text: async () => JSON.stringify({ url, headers: options.headers, redirect: options.redirect, request: JSON.parse(options.body), results: [{ url: 'https://example.org/a', title: 'Synthetic' }] }) };
  }; process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  return spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: 5000, env: { PATH: process.env.PATH, ...extra } })
}
function output(r) { assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout) }
const keyed = { KEENABLE_API_KEY: 'synthetic-secret' }

test('help and dry runs need no network and mask the key', () => {
  assert.ok(output(run([], {}, false)).usage)
  const dry = output(run(['search', 'onboarding', '--dry-run'], keyed, false))
  assert.equal(dry._dry_run, true)
  assert.equal(dry.url, 'https://api.keenable.ai/v1/search')
  assert.equal(dry.headers['X-API-Key'], '***')
  assert.equal(JSON.stringify(dry).includes('synthetic-secret'), false)
})

test('keyed search sends the key and only the options that were set', () => {
  const r = output(run(['search', '--query', 'SaaS onboarding', '--mode', 'realtime', '--max-results', '5', '--site', 'example.org', '--exclude-domains', 'a.com, b.com'], keyed))
  assert.equal(r.url, 'https://api.keenable.ai/v1/search')
  assert.equal(r.headers['X-API-Key'], 'synthetic-secret')
  assert.equal(r.redirect, 'manual')
  assert.deepEqual(r.request, { query: 'SaaS onboarding', mode: 'realtime', max_results: 5, site: 'example.org', exclude_domains: ['a.com', 'b.com'] })
  assert.deepEqual(output(run(['search', 'plain query'], keyed)).request, { query: 'plain query' })
})

test('keyless is explicit: refused by default, public tier with --keyless, never mixed with a key', () => {
  const refused = run(['search', 'q'], {}, false)
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /--keyless/)
  const r = output(run(['search', 'q', '--keyless']))
  assert.equal(r.url, 'https://api.keenable.ai/v1/search/public')
  assert.equal(r.headers['X-API-Key'], undefined)
  assert.equal(run(['search', 'q', '--keyless'], keyed, false).status, 1)
})

test('fetch maps content and freshness options', () => {
  const r = output(run(['fetch', '--urls', 'https://example.org/a,https://example.org/b', '--max-chars', '2000', '--max-age-hours', '0'], keyed))
  assert.equal(r.url, 'https://api.keenable.ai/v1/fetch')
  assert.deepEqual(r.request, { urls: ['https://example.org/a', 'https://example.org/b'], content: { max_chars: 2000 }, retrieval: { max_age_hours: 0 } })
  assert.equal(output(run(['fetch', '--urls', 'https://example.org/a', '--keyless'])).url, 'https://api.keenable.ai/v1/fetch/public')
})

test('invalid input fails before any request and never echoes the key', () => {
  const bad = [['search'], ['search', 'q', '--typo'], ['search', '--query', 'a', 'b'], ['search', 'q', '--mode', 'fast'],
    ['search', 'q', '--max-results', '0'], ['search', 'q', '--max-results', '51'], ['search', 'q', '--max-results', '1.5'],
    ['search', 'q', '--timeout-ms', '0'], ['search', 'q', '--urls', 'https://example.org'],
    ['fetch'], ['fetch', '--urls', 'ftp://example.org'], ['fetch', '--urls', 'https://user:pass@example.org'],
    ['fetch', '--urls', 'https://example.org', '--site', 'example.org'], ['fetch', '--urls', 'https://example.org', '--max-age-hours', '721']]
  for (const args of bad) {
    const r = run(args, keyed, false)
    assert.equal(r.status, 1, args.join(' '))
    assert.doesNotMatch(r.stderr, /Unexpected network|synthetic-secret/)
  }
  for (const key of ['', ' ', 'bad key']) {
    const r = run(['search', 'q'], { KEENABLE_API_KEY: key }, false)
    assert.equal(r.status, 1)
    assert.doesNotMatch(r.stderr, /Unexpected network/)
  }
})
