const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')
const cli = path.resolve(__dirname, '../../tools/clis/meta-ads.js')
function run(args, env = {}) {
  const code = `global.fetch = async (url, options) => new Response(JSON.stringify({ url, method: options.method, body: options.body ? JSON.parse(options.body) : null }));
    process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  const childEnv = { ...process.env, META_ACCESS_TOKEN: 'fixture-token', META_AD_ACCOUNT_ID: '12345', META_API_VERSION: undefined, ...env }
  for (const [key, value] of Object.entries(childEnv)) if (value === undefined) delete childEnv[key]
  return spawnSync(process.execPath, ['-e', code], { encoding: 'utf8', env: childEnv, timeout: 10000 })
}
function value(result) { assert.equal(result.status, 0, result.stderr); return JSON.parse(result.stdout) }
const create = ['campaigns', 'create', '--name', 'Test', '--objective', 'OUTCOME_SALES']

test('requests use the default version unless META_API_VERSION is set', () => {
  assert.equal(new URL(value(run(['accounts', 'list'])).url).pathname, '/v26.0/me/adaccounts')
  assert.equal(new URL(value(run(['accounts', 'list'], { META_API_VERSION: 'v25.0' })).url).pathname, '/v25.0/me/adaccounts')
})
test('a malformed META_API_VERSION fails before any request', () => {
  for (const version of ['26', '26.0', 'v26', 'v26.0/../me', 'latest']) {
    const result = run(['accounts', 'list'], { META_API_VERSION: version })
    assert.equal(result.status, 1, version)
    assert.equal(result.stdout, '')
    assert.match(JSON.parse(result.stderr).error, /META_API_VERSION/)
  }
})
test('audience list asks for the size fields that exist', () => {
  const fields = new URL(value(run(['audiences', 'list'])).url).searchParams.get('fields').split(',')
  assert.deepEqual(fields, ['id', 'name', 'approximate_count_lower_bound', 'approximate_count_upper_bound'])
})
test('campaign create always states ad set budget sharing, off unless asked', () => {
  const body = value(run(create)).body
  assert.equal(body.is_adset_budget_sharing_enabled, false)
  assert.equal(body.status, 'PAUSED')
  assert.equal(value(run([...create, '--adset-budget-sharing'])).body.is_adset_budget_sharing_enabled, true)
  assert.equal(value(run([...create, '--adset-budget-sharing', 'true'])).body.is_adset_budget_sharing_enabled, true)
  assert.equal(value(run([...create, '--adset-budget-sharing', 'false'])).body.is_adset_budget_sharing_enabled, false)
})
test('an unclear budget sharing value is rejected instead of read as false', () => {
  for (const flag of ['yes', '1', 'TRUE']) {
    const result = run([...create, '--adset-budget-sharing', flag])
    assert.equal(result.status, 1, flag)
    assert.match(JSON.parse(result.stdout).error, /true or false/)
  }
})
test('campaign status update does not touch budget sharing', () => {
  assert.deepEqual(value(run(['campaigns', 'update', '--id', '9', '--status', 'PAUSED'])).body, { status: 'PAUSED' })
})
