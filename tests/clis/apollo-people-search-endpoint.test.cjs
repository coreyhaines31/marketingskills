const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const cli = path.resolve(__dirname, '../../tools/clis/apollo.js')

// Stands in for Apollo: the retired people search route answers 422, every other route echoes the request.
function run(args) {
  const code = `global.fetch = async (url, options) => {
    const { pathname } = new URL(url);
    if (pathname === '/api/v1/mixed_people/search') {
      return new Response(JSON.stringify({ error: 'This endpoint is deprecated for API callers.' }), { status: 422 });
    }
    return new Response(JSON.stringify({ pathname, method: options.method, body: JSON.parse(options.body) }), { status: 200 });
  }; process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  return spawnSync(process.execPath, ['-e', code], {
    encoding: 'utf8', timeout: 10000,
    env: { ...process.env, APOLLO_API_KEY: 'fixture-token' },
  })
}

function output(r) {
  assert.equal(r.status, 0, r.stderr || r.stdout)
  return JSON.parse(r.stdout)
}

const filters = ['--titles', 'CEO,Head of Growth', '--locations', 'Berlin', '--seniorities', 'c_suite', '--employee-ranges', '1,100', '--keywords', 'fintech', '--page', '2', '--per-page', '10']
const expectedBody = {
  page: 2,
  per_page: 10,
  person_titles: ['CEO', 'Head of Growth'],
  person_locations: ['Berlin'],
  person_seniorities: ['c_suite'],
  organization_num_employees_ranges: ['1,100'],
  q_keywords: 'fintech',
}

test('people search posts its filters to the documented api_search route', () => {
  const sent = output(run(['people', 'search', ...filters]))
  assert.equal(sent.method, 'POST')
  assert.equal(sent.pathname, '/api/v1/mixed_people/api_search')
  assert.deepEqual(sent.body, expectedBody)
})

test('people search preview shows the same route and body as the real request', () => {
  const preview = output(run(['people', 'search', ...filters, '--dry-run']))
  assert.equal(preview.method, 'POST')
  assert.equal(preview.url, 'https://api.apollo.io/api/v1/mixed_people/api_search')
  assert.deepEqual(preview.body, expectedBody)
})
