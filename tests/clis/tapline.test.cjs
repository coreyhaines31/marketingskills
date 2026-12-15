const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const cli = path.resolve(__dirname, '../../tools/clis/tapline.js')
// The stub echoes the request so tests can check URL and headers. A reply can be forced per test.
function run(args, { reply, status = 200, network = true, key = 'fixture-secret' } = {}) {
  const source = `global.fetch = async (url, options) => {
    if (!${network}) throw new Error('Unexpected network request');
    const echo = { url, method: options.method ?? 'GET', key: options.headers['X-API-Key'], agent: options.headers['User-Agent'] };
    return new Response(JSON.stringify(${JSON.stringify(reply ?? null)} ?? echo), { status: ${status} });
  }; process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  const env = { PATH: process.env.PATH }
  if (key) env.TAPLINE_API_KEY = key
  return spawnSync(process.execPath, ['-e', source], { encoding: 'utf8', timeout: 10000, env })
}
function output(result, status = 0) {
  assert.equal(result.status, status, result.stderr)
  return JSON.parse(result.stdout)
}

test('each command calls its route with the key header and an integration User-Agent', () => {
  for (const [args, route] of [
    [['heatmap', '--video', 'dQw4w9WgXcQ'], '/v1/youtube/videos/dQw4w9WgXcQ/heatmap'],
    [['credits'], '/v1/account/credits'],
  ]) {
    const result = output(run(args))
    assert.equal(result.url, `https://api.tapline.sh${route}`)
    assert.equal(result.method, 'GET')
    assert.equal(result.key, 'fixture-secret')
    assert.equal(result.agent, 'marketingskills/tapline-cli')
  }
})

test('video URLs are encoded into the path', () => {
  assert.equal(output(run(['heatmap', '--video', 'https://youtu.be/dQw4w9WgXcQ'])).url,
    'https://api.tapline.sh/v1/youtube/videos/https%3A%2F%2Fyoutu.be%2FdQw4w9WgXcQ/heatmap')
})

test('--top returns the most-replayed segments first', () => {
  const reply = { video_id: 'abc', heatmap: [
    { start_time: 0, end_time: 2, value: 0.4 },
    { start_time: 2, end_time: 4, value: 1 },
    { start_time: 4, end_time: 6, value: 0.7 },
  ] }
  assert.deepEqual(output(run(['heatmap', '--video', 'abc', '--top', '2'], { reply })), {
    video_id: 'abc',
    segment_count: 3,
    peaks: [{ start_time: 2, end_time: 4, value: 1 }, { start_time: 4, end_time: 6, value: 0.7 }],
  })
  assert.deepEqual(output(run(['heatmap', '--video', 'abc'], { reply })), reply)
})

test('invalid input fails before a billed request', () => {
  for (const args of [
    ['heatmap'],
    ['heatmap', '--video'],
    ['heatmap', '--video', 'abc', '--top', '0'],
    ['heatmap', '--video', 'abc', '--top', '101'],
    ['heatmap', '--video', 'abc', '--top', '1.5'],
    ['unknown'],
  ]) {
    const result = run(args, { network: false })
    assert.equal(result.status, 1, args.join(' '))
    assert.doesNotMatch(result.stderr, /Unexpected network/)
  }
})

test('an HTTP failure exits 1 and keeps the error payload', () => {
  const reply = { code: 'unauthenticated', message: 'API key is invalid.' }
  assert.deepEqual(output(run(['credits'], { reply, status: 401 }), 1), reply)
  assert.deepEqual(output(run(['heatmap', '--video', 'abc', '--top', '3'], { reply, status: 401 }), 1), reply)
})

test('a missing key fails without network, but help and dry runs work without one and hide the key', () => {
  const missing = run(['heatmap', '--video', 'abc'], { key: null, network: false })
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /TAPLINE_API_KEY/)
  assert.ok(output(run([], { key: null, network: false })).usage)
  const dry = output(run(['heatmap', '--video', 'abc', '--top', '3', '--dry-run'], { network: false }))
  assert.equal(dry._dry_run, true)
  assert.equal(dry.url, 'https://api.tapline.sh/v1/youtube/videos/abc/heatmap')
  assert.equal(dry.headers['X-API-Key'], '***')
  assert.equal(JSON.stringify(dry).includes('fixture-secret'), false)
})
