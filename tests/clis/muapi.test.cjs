const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const cli = path.resolve(__dirname, '../../tools/clis/muapi.js')
// The stub echoes each request, or returns the queued replies in order. Every call is logged to stderr.
function run(args, { replies, status = 200, network = true, key = 'fixture-secret' } = {}) {
  const source = `const queue = ${JSON.stringify(replies ?? null)};
  global.fetch = async (url, options) => {
    if (!${network}) throw new Error('Unexpected network request');
    const isForm = options.body instanceof FormData;
    const echo = { url, method: options.method, key: options.headers['x-api-key'], body: isForm ? { form: [...options.body.keys()] } : options.body ? JSON.parse(options.body) : undefined };
    process.stderr.write('CALL ' + JSON.stringify(echo) + '\\n');
    const reply = queue ? queue.shift() : echo;
    return new Response(JSON.stringify(reply), { status: ${status} });
  }; process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  const env = { PATH: process.env.PATH }
  if (key) env.MUAPI_API_KEY = key
  return spawnSync(process.execPath, ['-e', source], { encoding: 'utf8', timeout: 10000, env })
}
function output(result, status = 0) {
  assert.equal(result.status, status, result.stderr)
  return JSON.parse(result.stdout)
}
const calls = (result) => result.stderr.split('\n').filter((l) => l.startsWith('CALL ')).map((l) => JSON.parse(l.slice(5)))

test('generate posts the inputs to the model endpoint with the x-api-key header', () => {
  const result = output(run(['generate', 'flux-dev-image', '--prompt', 'coffee bag', '--params', '{"width":1024,"height":1024}']))
  assert.equal(result.url, 'https://api.muapi.ai/api/v1/flux-dev-image')
  assert.equal(result.method, 'POST')
  assert.equal(result.key, 'fixture-secret')
  assert.deepEqual(result.body, { width: 1024, height: 1024, prompt: 'coffee bag' })
})

test('common flags map to API field names and override --params', () => {
  const result = output(run(['generate', 'kling-v3.0-pro-image-to-video', '--prompt', 'push in', '--aspect-ratio', '9:16', '--duration', '5', '--image-url', 'https://x/y.png', '--params', '{"prompt":"old","seed":7}']))
  assert.deepEqual(result.body, { prompt: 'push in', seed: 7, aspect_ratio: '9:16', image_url: 'https://x/y.png', duration: 5 })
})

test('generate --wait polls the prediction until it completes', () => {
  const replies = [{ request_id: 'req_1' }, { status: 'processing' }, { status: 'completed', outputs: ['https://cdn/out.png'] }]
  const res = run(['generate', 'flux-dev-image', '--prompt', 'p', '--wait', '--interval-ms', '0'], { replies })
  assert.deepEqual(output(res), { status: 'completed', outputs: ['https://cdn/out.png'] })
  const urls = calls(res).map((c) => c.url)
  assert.deepEqual(urls, ['https://api.muapi.ai/api/v1/flux-dev-image', 'https://api.muapi.ai/api/v1/predictions/req_1/result', 'https://api.muapi.ai/api/v1/predictions/req_1/result'])
})

test('a failed generation or exhausted polling exits 1', () => {
  const failed = run(['wait', 'req_1', '--interval-ms', '0'], { replies: [{ status: 'failed', error: 'nsfw' }] })
  assert.deepEqual(output(failed, 1), { status: 'failed', error: 'nsfw' })
  const pending = run(['wait', 'req_1', '--interval-ms', '0', '--max-polls', '2'], { replies: [{ status: 'processing' }, { status: 'processing' }] })
  assert.match(output(pending, 1).error, /Still running after 2 polls/)
})

test('result, balance and estimate use the documented routes', () => {
  assert.equal(output(run(['result', 'abc-123'])).url, 'https://api.muapi.ai/api/v1/predictions/abc-123/result')
  assert.equal(output(run(['balance'])).url, 'https://api.muapi.ai/api/v1/account/balance')
  const est = output(run(['estimate', 'veo3-text-to-video', '--prompt', 'p', '--duration', '8']))
  assert.equal(est.url, 'https://api.muapi.ai/api/v1/models/veo3-text-to-video/estimate-cost')
  assert.deepEqual(est.body, { prompt: 'p', duration: 8 })
})

test('upload sends the file as multipart form data', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'muapi-')), 'logo.png')
  fs.writeFileSync(file, 'png-bytes')
  const result = output(run(['upload', '--file', file]))
  assert.equal(result.url, 'https://api.muapi.ai/api/v1/upload_file')
  assert.deepEqual(result.body, { form: ['file'] })
  assert.equal(output(run(['upload', '--file', file, '--dry-run'], { network: false })).body.bytes, 9)
})

test('endpoints and schema read the public OpenAPI spec without a key', () => {
  const spec = {
    paths: {
      '/api/v1/flux-dev-image': { post: { summary: 'Flux Dev', requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/Flux' } } } } } },
      '/api/v1/veo3-text-to-video': { post: { summary: 'Veo 3' } },
      '/api/v1/predictions/{request_id}/result': { get: {} },
    },
    components: { schemas: { Flux: { type: 'object', required: ['prompt'], properties: { prompt: { type: 'string' } } } } },
  }
  const list = output(run(['endpoints', '--filter', 'veo'], { replies: [spec], key: null }))
  assert.deepEqual(list, [{ endpoint: 'veo3-text-to-video', summary: 'Veo 3' }])
  const schema = output(run(['schema', 'flux-dev-image'], { replies: [spec], key: null }))
  assert.deepEqual(schema.schema, { type: 'object', required: ['prompt'], properties: { prompt: { type: 'string' } } })
  assert.equal(output(run(['schema', 'nope'], { replies: [spec], key: null }), 1).error.includes('No POST'), true)
})

test('invalid input fails before a billed request', () => {
  for (const args of [
    ['generate'],
    ['generate', 'flux-dev-image'],
    ['generate', '../account/topup', '--prompt', 'p'],
    ['generate', 'flux-dev-image', '--prompt'],
    ['generate', 'flux-dev-image', '--params', '[1]'],
    ['generate', 'flux-dev-image', '--params', '{bad'],
    ['generate', 'flux-dev-image', '--prompt', 'p', '--duration', '0'],
    ['result', 'a/b'],
    ['upload'],
    ['upload', '--file', '/no/such/file.png'],
  ]) {
    const result = run(args, { network: false })
    assert.equal(result.status, 1, args.join(' '))
    assert.doesNotMatch(result.stderr, /Unexpected network/)
  }
})

test('an HTTP error exits 1 and keeps the payload', () => {
  const reply = { detail: 'Insufficient balance' }
  assert.deepEqual(output(run(['generate', 'flux-dev-image', '--prompt', 'p', '--wait'], { replies: [reply], status: 402 }), 1), reply)
})

test('a missing key fails, but help and dry runs work without one and hide auth', () => {
  const missing = run(['balance'], { key: null, network: false })
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /MUAPI_API_KEY/)
  assert.ok(output(run([], { key: null, network: false })).usage)
  const dry = output(run(['generate', 'flux-dev-image', '--prompt', 'p', '--wait', '--dry-run'], { network: false }))
  assert.equal(dry._dry_run, true)
  assert.equal(dry.headers['x-api-key'], '***')
  assert.equal(JSON.stringify(dry).includes('fixture-secret'), false)
  assert.equal(output(run(['balance', '--dry-run'], { key: null, network: false }))._dry_run, true)
})
