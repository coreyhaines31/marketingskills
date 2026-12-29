const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')
const cli = path.resolve(__dirname, '../../tools/clis/paddle.js')

function run(args) {
  const source = `global.fetch = async (url, options) => {
    console.error('REQUEST ' + JSON.stringify({ url, method: options.method, body: JSON.parse(options.body) }));
    return new Response(JSON.stringify({ data: { id: 'pri_fixture' } }), { status: 200 });
  }; process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  return spawnSync(process.execPath, ['-e', source], {
    encoding: 'utf8', timeout: 5000,
    env: { ...process.env, PADDLE_API_KEY: 'test-only-key', PADDLE_SANDBOX: 'false' },
  })
}
const update = ['prices', 'update', '--id', 'pri_fixture']
for (const flags of [['--amount', '2000'], ['--currency', 'EUR'], ['--amount', '--currency', 'EUR'], ['--amount', '2000', '--currency'], ['--amount', '', '--currency', 'EUR']]) {
  for (const preview of [false, true]) {
    test(`incomplete unit price ${JSON.stringify(flags)} rejects before ${preview ? 'preview' : 'update'}`, () => {
      const child = run([...update, ...flags, ...(preview ? ['--dry-run'] : [])])
      assert.equal(child.status, 1, child.stderr)
      assert.match(JSON.parse(child.stdout).error, /--amount and --currency.*together/)
      assert.equal(child.stderr.includes('REQUEST '), false, 'must not send a PATCH without the new price')
    })
  }
}
for (const [flags, expected] of [
  [['--amount', '2000', '--currency', 'EUR'], { unit_price: { amount: '2000', currency_code: 'EUR' } }],
  [['--description', 'Pro'], { description: 'Pro' }],
  [['--status', 'archived'], { status: 'archived' }],
]) {
  for (const preview of [false, true]) {
    test(`update ${JSON.stringify(flags)} preserves ${preview ? 'preview' : 'update'} payload`, () => {
      const child = run([...update, ...flags, ...(preview ? ['--dry-run'] : [])])
      assert.equal(child.status, 0, child.stderr)
      let request
      if (preview) {
        request = JSON.parse(child.stdout)
        assert.equal(request.headers.Authorization, '***')
        assert.equal(child.stderr.includes('REQUEST '), false)
      } else {
        request = JSON.parse(child.stderr.split('REQUEST ')[1])
      }
      assert.equal(request.url, 'https://api.paddle.com/prices/pri_fixture')
      assert.equal(request.method, 'PATCH')
      assert.deepEqual(request.body, expected)
      assert.equal(child.stdout.includes('test-only-key'), false)
    })
  }
}
