const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const cli = path.resolve(__dirname, '../../tools/clis/novoads.js')
const API = 'https://api.novoads.ai/v1'
// The stub answers with `replies` in order, then with an echo of the request. Every request is printed to stderr, and no wait is real.
function run(args, { replies = [], status = [], network = true, key = 'fixture-secret' } = {}) {
  const source = `const replies = ${JSON.stringify(replies)}, status = ${JSON.stringify(status)};
  global.setTimeout = done => setImmediate(done);
  global.fetch = async (url, options = {}) => {
    if (!${network}) throw new Error('Unexpected network request');
    const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body?.length;
    const echo = { url, method: options.method ?? 'GET', redirect: options.redirect, headers: options.headers ?? {}, body };
    console.error('REQUEST ' + JSON.stringify(echo));
    const reply = replies.shift() ?? echo;
    return new Response(typeof reply === 'string' ? reply : JSON.stringify(reply), { status: status.shift() ?? 200 });
  }; process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  const env = { PATH: process.env.PATH }
  if (key) env.NOVOADS_API_KEY = key
  return spawnSync(process.execPath, ['-e', source], { encoding: 'utf8', timeout: 10000, env })
}
function output(result, status = 0) {
  assert.equal(result.status, status, result.stderr)
  return JSON.parse(result.stdout)
}
const requests = result => result.stderr.split('\n').filter(line => line.startsWith('REQUEST ')).map(line => JSON.parse(line.slice(8)))

test('the reads call their route with a bearer key and an integration User-Agent', () => {
  for (const [args, route] of [[['me'], '/me'], [['models'], '/models'], [['job', '--id', 'a/b'], '/generations/a%2Fb']]) {
    const result = output(run(args))
    assert.equal(result.url, `${API}${route}`)
    assert.equal(result.method, 'GET')
    assert.equal(result.redirect, 'error')
    assert.equal(result.headers.Authorization, 'Bearer fixture-secret')
    assert.equal(result.headers['User-Agent'], 'marketingskills/novoads-cli')
  }
})

test('a command that spends credits only asks the price, and sends the same body with --confirm', () => {
  const price = { credits: 15, balance: 100, sufficient: true }
  for (const [args, kind, route, body] of [
    [['video', '--prompt', 'p', '--image', 'a1, a2'], 'video', '/videos', { model: 'muse-video-2', prompt: 'p', durationSeconds: 15, aspectRatio: '9:16', referenceAssetIds: ['a1', 'a2'] }],
    [['image', '--prompt', 'p', '--image', 'a1'], 'image', '/images', { model: 'gpt-image-2.6-flare', prompt: 'p', aspectRatio: '4:5', referenceAssetIds: ['a1'] }],
    [['captions', '--job', 'j1', '--lines', '[{"start":0,"end":1,"text":"Hi"}]'], 'caption', '/captions', { jobId: 'j1', preset: 'tiktok-no-box', lines: [{ start: 0, end: 1, text: 'Hi' }] }],
    [['ads', '--query', 'Huel', '--country', 'US', '--count', '5'], 'competitor-ads', '/competitor-ads', { query: 'Huel', mediaType: 'video', country: 'US', count: 5 }],
  ]) {
    const asked = run(args, { replies: [price] })
    assert.match(output(asked).next, /nothing was charged.*--confirm/)
    assert.deepEqual(requests(asked).map(r => [r.url, r.body]), [[`${API}/estimates`, { kind, ...body }]])
    const made = requests(run([...args, '--confirm']))
    assert.deepEqual(made.map(r => [r.url, r.body]), [[`${API}${route}`, body]])
    assert.equal('Idempotency-Key' in made[0].headers, ['video', 'image'].includes(kind))
  }
  assert.match(output(run(['image', '--prompt', 'p'], { replies: [{ ...price, sufficient: false }] })).next, /does not cover/)
})

test('the same video command sends the same Idempotency-Key, and an own key only names another take of it', () => {
  const key = (prompt, ...take) => requests(run(['video', '--prompt', prompt, ...take, '--confirm']))[0].headers['Idempotency-Key']
  assert.match(key('p'), /^[0-9a-f]{64}$/)
  assert.equal(key('p'), key('p'))
  const take = ['--idempotency-key', 'take-2']
  assert.equal(new Set([key('p'), key('q'), key('p', ...take), key('q', ...take)]).size, 4)
})

test('a paid call without a clear answer says that it may have been charged, and which repeat is safe', () => {
  assert.match(output(run(['ads', '--query', 'Huel', '--confirm'], { network: false }), 1).next, /may have been made and charged.*charged again/)
  for (const args of [['video', '--prompt', 'p'], ['captions', '--job', 'j1']]) assert.match(output(run([...args, '--confirm'], { network: false }), 1).next, /may have been made and charged.*not charged twice/)
  assert.match(output(run(['image', '--prompt', 'p', '--confirm'], { replies: ['<html>'], status: [524] }), 1).next, /not charged twice/)
  assert.match(output(run(['ads', '--query', 'Huel', '--confirm'], { replies: [{ error: { code: 'internal' } }], status: [500] }), 1).next, /charged again/)
})

test('invalid input fails before any request', () => {
  for (const args of [
    ['unknown'], ['video'], ['video', '--prompt'], ['video', '--prompt', '', '--confirm'], ['video', '--prompt', 'A', 'woman', '--confirm'],
    ['video', '--prompt', 'p', '--second', '4'], ['video', '--prompt', 'p', '--seconds', '1.5'], ['video', '--prompt', 'p', '--confirm', 'false'],
    ['video', '--prompt', 'p', '--prompt', 'q'], ['video', '--prompt', 'p', '--image', 'a1,', '--confirm'],
    ['captions', '--job', 'j1', '--lines', 'Hi'], ['ads', '--query', 'Huel', '--timeout-ms', '0', '--confirm'],
    ['job', '--id', 'j1', '--wait', '0'], ['job', '--id', 'j1', '--save', cli], ['job', '--id', 'j1', '--save', path.join(cli, 'no-folder', 'ad.mp4')], ['job', '--id', 'j1', '--save', 'ads/'],
    ['upload', '--file', 'photo.heic'], ['upload', '--file', 'missing.jpg'],
  ]) {
    const result = run(args, { network: false })
    assert.equal(result.status, 1, args.join(' '))
    assert.doesNotMatch(result.stdout + result.stderr, /Unexpected network|may have been/, args.join(' '))
  }
})

test('files go to and come from signed links without the API key', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'novoads-'))
  try {
    const photo = path.join(dir, 'jar.jpg')
    fs.writeFileSync(photo, 'photo')
    const slot = { assetId: 'a1', uploadUrl: 'https://files.example/put', method: 'PUT', headers: { 'Content-Type': 'image/jpeg' } }
    const sent = run(['upload', '--file', photo], { replies: [slot] })
    assert.deepEqual(output(sent), { assetId: 'a1', file: photo, sizeBytes: 5 })
    assert.deepEqual(requests(sent)[0].body, { contentType: 'image/jpeg', sizeBytes: 5 })
    assert.deepEqual(requests(sent)[1], { url: 'https://files.example/put', method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: 5 })
    assert.match(output(run(['upload', '--file', photo], { replies: [slot, 'no'], status: [200, 403] }), 1).error, /not stored/)

    const file = name => path.join(dir, name)
    const job = { jobId: 'j1', status: 'succeeded', images: [{ url: 'https://files.example/1' }, { url: 'https://files.example/2' }] }
    const get = (name, options) => run(['job', '--id', 'j1', '--wait', '--save', file(name)], { replies: [job, 'one', 'two'], ...options })
    const got = get('ad.png')
    assert.deepEqual(output(got).saved, [file('ad.png'), file('ad-2.png')])
    assert.deepEqual(output(got).saved.map(name => fs.readFileSync(name, 'utf8')), ['one', 'two'])
    assert.deepEqual(requests(got)[1].headers, {})

    assert.match(output(get('refused.png', { status: [200, 403] }), 1).error, /finished, but its file was not saved: HTTP 403/)
    assert.equal(fs.existsSync(file('refused.png')), false)
    fs.writeFileSync(file('new-2.png'), 'mine')
    assert.match(output(get('new.png'), 1).error, /not saved/)
    assert.equal(fs.readFileSync(file('new-2.png'), 'utf8'), 'mine')
  } finally {
    fs.rmSync(dir, { recursive: true })
  }
})

test('--wait asks again until the job is done, and an unfinished job is no success when a file was asked for', () => {
  const [queued, finalizing, done] = ['queued', 'finalizing', 'succeeded'].map(status => ({ jobId: 'j1', status }))
  const waited = run(['job', '--id', 'j1', '--wait'], { replies: [queued, finalizing, done] })
  assert.deepEqual(output(waited), done)
  assert.equal(requests(waited).length, 3)
  assert.match(output(run(['job', '--id', 'j1'], { replies: [queued] })).next, /same command again/)
  assert.match(output(run(['job', '--id', 'j1', '--save', 'ad.mp4'], { replies: [queued] }), 1).next, /same command again/)
})

test('a failed job and an HTTP failure exit 1 and keep the answer', () => {
  for (const status of ['failed', 'blocked', 'canceled']) {
    const stopped = { jobId: 'j1', status, error: null }
    assert.deepEqual(output(run(['job', '--id', 'j1', '--wait'], { replies: [stopped] }), 1), stopped)
  }
  const refused = { error: { code: 'unauthorized', message: 'Invalid API key.' } }
  for (const args of [['me'], ['video', '--prompt', 'p'], ['video', '--prompt', 'p', '--confirm']]) {
    assert.deepEqual(output(run(args, { replies: [refused], status: [401] }), 1), refused)
  }
  for (const status of [502, 200]) assert.deepEqual(output(run(['me'], { replies: ['<html>'], status: [status] }), 1), { status, body: '<html>' })
})

test('a missing key fails without network, help and dry runs work without one, and the key is never printed', () => {
  const missing = run(['me'], { key: null, network: false })
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /NOVOADS_API_KEY/)
  const broken = run(['me'], { key: 'fixture-secret\nsecond-secret', network: false })
  assert.equal(broken.status, 1)
  assert.doesNotMatch(broken.stdout + broken.stderr, /secret|Unexpected network/)
  assert.ok(output(run([], { key: null, network: false })).usage)
  assert.ok(output(run(['video', '--help'], { key: null, network: false })).usage)
  for (const [key, ...extra] of [[null], ['fixture-secret', '--confirm']]) {
    const dry = run(['video', '--prompt', 'p', '--dry-run', ...extra], { key, network: false })
    assert.equal(output(dry)._dry_run, true)
    assert.equal(output(dry).url, `${API}${extra.length ? '/videos' : '/estimates'}`)
    assert.equal(output(dry).headers.Authorization, '***')
    assert.doesNotMatch(dry.stdout, /fixture-secret/)
  }
})
