const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const cli = path.resolve(__dirname, '../../tools/clis/google-search-console.js')
function run(argv, env = {}, response = "throw new Error('unexpected network request')") {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'marketing-contract-'))
  const mock = path.join(tmp, 'fetch.cjs')
  fs.writeFileSync(mock, `const assert = require('node:assert/strict'); global.fetch = async (url, opts) => { ${response} };`)
  const childEnv = { ...process.env, ...env }
  for (const [key, val] of Object.entries(env)) if (val === undefined) delete childEnv[key]
  try {
    return spawnSync(process.execPath, ['--require', mock, cli, ...argv], { env: childEnv, encoding: 'utf8', timeout: 10000 })
  } finally { fs.rmSync(tmp, { recursive: true, force: true }) }
}
function value(result, expectedStatus = 0) {
  assert.equal(result.status, expectedStatus, result.stderr)
  return JSON.parse(result.stdout)
}

const env = { GSC_ACCESS_TOKEN: 'fixture-token' }
const argv = ['sitemaps', 'submit', '--site-url', 'sc-domain:example.com', '--sitemap-url', 'https://example.com/sitemap.xml']
test('submission dry-run remains a request preview and does not fetch', () => {
  const result = value(run([...argv, '--dry-run'], env))
  assert.equal(result._dry_run, true)
  assert.equal(result.method, 'PUT')
  assert.equal(result.headers.Authorization, '***')
  assert.equal(result.success, undefined)
  assert.equal(result.url, 'https://searchconsole.googleapis.com/webmasters/v3/sites/sc-domain%3Aexample.com/sitemaps/https%3A%2F%2Fexample.com%2Fsitemap.xml')
})
for (const status of [200, 204]) {
  test(`empty HTTP ${status} confirms sitemap submission`, () => {
    const result = value(run(argv, env, `assert.equal(opts.method,'PUT'); assert.equal(opts.body,undefined); assert.equal(opts.headers.Authorization,'Bearer fixture-token'); return new Response(null,{status:${status}});`))
    assert.equal(result.success, true)
    assert.match(result.message, /submitted/i)
  })
}
for (const status of [400, 403, 500]) {
  test(`empty HTTP ${status} is not rewritten as success`, () => {
    const result = value(run(argv, env, `return new Response(null,{status:${status}});`), 1)
    assert.equal(result.success, undefined)
    assert.equal(result.status, status)
  })
}
test('provider JSON errors remain intact', () => {
  const error = { error: { code: 403, message: 'Permission denied' } }
  const result = value(run(argv, env, `return new Response(${JSON.stringify(JSON.stringify(error))},{status:403});`), 1)
  assert.deepEqual(result, error)
})
test('a nonempty provider response is preserved', () => {
  assert.deepEqual(value(run(argv, env, "return new Response('fixture response');")), { status: 200, body: 'fixture response' })
})


test('sitemap listing preserves rejected plain-text diagnostics and fails', () => {
  const args = ['sitemaps', 'list', '--site-url', 'sc-domain:example.com']
  const result = value(run(args, env, "assert.equal(opts.method, 'GET'); assert.equal(url, 'https://searchconsole.googleapis.com/webmasters/v3/sites/sc-domain%3Aexample.com/sitemaps'); return new Response('retry later', { status: 429 });"), 1)
  assert.deepEqual(result, { status: 429, body: 'retry later' })
})

test('search preserves rejected JSON without an error property and fails', () => {
  const args = ['search', 'query', '--site-url', 'sc-domain:example.com', '--start-date', '2026-09-01', '--end-date', '2026-09-30']
  const result = value(run(args, env, "assert.equal(opts.method, 'POST'); assert.equal(url, 'https://searchconsole.googleapis.com/webmasters/v3/sites/sc-domain%3Aexample.com/searchAnalytics/query'); assert.deepEqual(JSON.parse(opts.body), { startDate: '2026-09-01', endDate: '2026-09-30', rowLimit: 100, dimensions: ['query'] }); return new Response(JSON.stringify({ message: 'provider unavailable', request_id: 'fixture-request' }), { status: 503 });"), 1)
  assert.deepEqual(result, { message: 'provider unavailable', request_id: 'fixture-request' })
})

test('inspection preserves an empty HTTP rejection and fails', () => {
  const args = ['inspect', 'url', '--site-url', 'sc-domain:example.com', '--url', 'https://example.com/page']
  const result = value(run(args, env, "assert.equal(opts.method, 'POST'); assert.equal(url, 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect'); assert.deepEqual(JSON.parse(opts.body), { inspectionUrl: 'https://example.com/page', siteUrl: 'sc-domain:example.com' }); return new Response(null, { status: 500 });"), 1)
  assert.deepEqual(result, { status: 500, body: '' })
})

test('successful sitemap listing preserves JSON and successful status', () => {
  const result = value(run(['sitemaps', 'list', '--site-url', 'sc-domain:example.com'], env, "assert.equal(opts.method, 'GET'); return new Response(JSON.stringify({ sitemap: [{ path: 'https://example.com/sitemap.xml' }] }), { status: 200 });"))
  assert.deepEqual(result, { sitemap: [{ path: 'https://example.com/sitemap.xml' }] })
})

test('empty successful non-PUT response retains its existing diagnostic shape', () => {
  const result = value(run(['sitemaps', 'list', '--site-url', 'sc-domain:example.com'], env, "assert.equal(opts.method, 'GET'); return new Response(null, { status: 204 });"))
  assert.deepEqual(result, { status: 204, body: '' })
})

test('a provider error in a successful HTTP response still fails', () => {
  const error = { error: { code: 400, message: 'Provider rejected request' } }
  const result = value(run(['sitemaps', 'list', '--site-url', 'sc-domain:example.com'], env, "return new Response(JSON.stringify({ error: { code: 400, message: 'Provider rejected request' } }), { status: 200 });"), 1)
  assert.deepEqual(result, error)
})

test('credential-free no-argument usage remains successful and offline', () => {
  const result = value(run([], { GSC_ACCESS_TOKEN: undefined }))
  assert.equal(result.error, 'Unknown command')
  assert.equal(typeof result.usage['sitemaps list'], 'string')
})
