const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const cli = path.resolve(__dirname, '../../tools/clis/klaviyo.js')

function run(args, env = {}) {
  const source = `global.fetch = async (url, options) => ({ status: 200, text: async () => JSON.stringify({ url: String(url), headers: options.headers }) });
    process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  const childEnv = { ...process.env, KLAVIYO_API_KEY: 'fixture-secret', KLAVIYO_REVISION: undefined, ...env }
  for (const [key, value] of Object.entries(childEnv)) if (value === undefined) delete childEnv[key]
  const result = spawnSync(process.execPath, ['-e', source], { encoding: 'utf8', timeout: 10000, env: childEnv })
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

test('requests send the default revision', () => {
  assert.equal(run(['lists', 'list', '--page-size', '10']).headers.revision, '2026-07-15')
  assert.equal(run(['lists', 'create', '--name', 'Newsletter']).headers.revision, '2026-07-15')
})
test('KLAVIYO_REVISION overrides the default revision', () => {
  assert.equal(run(['campaigns', 'list'], { KLAVIYO_REVISION: '2026-10-15' }).headers.revision, '2026-10-15')
})
test('usage lists the revision variable', () => {
  const result = spawnSync(process.execPath, [cli], { encoding: 'utf8', timeout: 10000 })
  assert.match(JSON.parse(result.stdout).usage.env, /KLAVIYO_REVISION/)
})
