const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')
const cli = path.resolve(__dirname, '../../tools/clis/google-search-console.js')

function run(args, { token = 'fixture-token', oracle = '' } = {}) {
  const env = { ...process.env }
  if (token === null) delete env.GSC_ACCESS_TOKEN
  else env.GSC_ACCESS_TOKEN = token
  const fixture = `global.fetch=async(url,options)=>{
    const body=options.body?JSON.parse(options.body):undefined;${oracle}
    return new Response(JSON.stringify({rows:[],request:body}),{status:200});
  };process.argv=['node',${JSON.stringify(cli)},...${JSON.stringify(args)}];require(${JSON.stringify(cli)});`
  return spawnSync(process.execPath, ['-e', fixture], { encoding: 'utf8', timeout: 10000, env })
}

function output(result) {
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

const baseQuery = sub => ['search', sub, '--site-url', 'sc-domain:example.com', '--start-date', '2026-09-01', '--end-date', '2026-09-30']

test('search sends dimensionFilterGroups with explicit operator and expression', () => {
  const res = output(run([
    ...baseQuery('query'),
    '--filter-dimension', 'query',
    '--filter-operator', 'includingRegex',
    '--filter-expression', '(?i)^(how|what)\\b',
  ]))
  assert.deepEqual(res.request.dimensionFilterGroups, [{
    filters: [{
      dimension: 'query',
      operator: 'includingRegex',
      expression: '(?i)^(how|what)\\b',
    }],
  }])
})

test('search defaults filter operator to contains when omitted', () => {
  const res = output(run([
    ...baseQuery('pages'),
    '--filter-dimension', 'page',
    '--filter-expression', '/blog/',
  ]))
  assert.deepEqual(res.request.dimensionFilterGroups, [{
    filters: [{
      dimension: 'page',
      operator: 'contains',
      expression: '/blog/',
    }],
  }])
})

test('search omits dimensionFilterGroups when no filter flags are passed', () => {
  const res = output(run(baseQuery('query')))
  assert.equal(Object.hasOwn(res.request, 'dimensionFilterGroups'), false)
})

test('search devices uses device dimension', () => {
  const res = output(run(baseQuery('devices')))
  assert.deepEqual(res.request.dimensions, ['device'])
})

test('dry-run works without GSC_ACCESS_TOKEN and masks Authorization header', () => {
  const res = output(run([
    ...baseQuery('devices'),
    '--filter-dimension', 'country',
    '--filter-operator', 'equals',
    '--filter-expression', 'usa',
    '--dry-run',
  ], { token: null, oracle: "throw new Error('unexpected request')" }))
  assert.equal(res._dry_run, true)
  assert.equal(res.headers.Authorization, '***')
  assert.deepEqual(res.body.dimensions, ['device'])
  assert.deepEqual(res.body.dimensionFilterGroups, [{
    filters: [{ dimension: 'country', operator: 'equals', expression: 'usa' }],
  }])
})

test('invalid filter dimension, operator, or missing expression fails before a request', () => {
  const cases = [
    ['--filter-dimension', 'invalid', '--filter-expression', 'foo'],
    ['--filter-dimension', 'query', '--filter-operator', 'badOp', '--filter-expression', 'foo'],
    ['--filter-dimension', 'query'],
    ['--filter-expression', '/blog/'],
  ]
  for (const extra of cases) {
    const result = run([...baseQuery('query'), ...extra], { oracle: "throw new Error('unexpected request')" })
    assert.equal(result.status, 1)
    assert.match(JSON.parse(result.stderr).error, /--filter-/)
  }
})
