const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')
const cli = path.resolve(__dirname, '../../tools/clis/semrush.js')

function run(args, key = 'fixture-key', response) {
  const source = `global.fetch = async () => {
    const response = ${JSON.stringify(response)};
    if (!response) throw new Error('Unexpected provider request');
    return new Response(response.text, { status: response.status });
  };
    process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}];
    require(${JSON.stringify(cli)});`
  return spawnSync(process.execPath, ['-e', source], {
    encoding: 'utf8', timeout: 10000,
    env: { ...process.env, SEMRUSH_API_KEY: key }
  })
}

const failures = [
  [['domain', 'overview'], '--domain required'],
  [['domain', 'organic'], '--domain required'],
  [['domain', 'competitors'], '--domain required'],
  [['keywords', 'overview'], '--phrase required'],
  [['keywords', 'related'], '--phrase required'],
  [['keywords', 'difficulty'], '--phrase required'],
  [['backlinks', 'overview'], '--target required'],
  [['backlinks', 'list'], '--target required'],
  [['domain', 'unknown'], 'Unknown domain subcommand. Use: overview, organic, competitors'],
  [['keywords', 'unknown'], 'Unknown keywords subcommand. Use: overview, related, difficulty'],
  [['backlinks', 'unknown'], 'Unknown backlinks subcommand. Use: overview, list'],
  [['unknown'], 'Unknown command'],
]

for (const [command, error] of failures) {
  for (const preview of [false, true]) {
    test(`local ${command.join(' ')} error fails${preview ? ' in preview' : ''}`, () => {
      const result = run([...command, ...(preview ? ['--dry-run'] : [])])
      assert.equal(result.stderr, '')
      assert.equal(result.signal, null)
      assert.equal(JSON.parse(result.stdout).error, error)
      assert.equal(result.status, 1)
    })
  }
}

for (const key of ['fixture-key', '']) {
  test(`no-argument help succeeds ${key ? 'with' : 'without'} credentials`, () => {
    const result = run([], key)
    assert.equal(result.stderr, '')
    assert.equal(result.status, 0)
    assert.ok(JSON.parse(result.stdout).usage)
  })
}

test('HTTP rejection remains failure even when its text starts with ERROR 50', () => {
  const text = 'ERROR 50 :: NOTHING FOUND'
  const result = run(['domain', 'organic', '--domain', 'example.com'], 'fixture-key', { status: 500, text })
  assert.equal(result.status, 1)
  assert.equal(result.stderr, '')
  assert.deepEqual(JSON.parse(result.stdout), { error: text, status: 500 })
})

test('other provider error numbers are not treated as no-results', () => {
  const text = 'ERROR 500 :: Report unavailable'
  const result = run(['domain', 'organic', '--domain', 'example.com'], 'fixture-key', { status: 200, text })
  assert.equal(result.status, 1)
  assert.equal(result.stderr, '')
  assert.deepEqual(JSON.parse(result.stdout), { error: text })
})
