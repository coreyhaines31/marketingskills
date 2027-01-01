const {test} = require('node:test')
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const path = require('node:path')
const cli = path.resolve(__dirname, '../../tools/clis/tiktok-ads.js')
function run(args) {
  const script = `global.fetch = async (url, options) => { process.stderr.write('FETCH_CALLED'); return new Response(JSON.stringify({code:0,body:JSON.parse(options.body)}),{status:200}) }; process.argv = ['node',${JSON.stringify(cli)},...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  return spawnSync(process.execPath,['-e',script],{encoding:'utf8',timeout:10000,env:{...process.env,TIKTOK_ACCESS_TOKEN:'fixture-token',TIKTOK_ADVERTISER_ID:'1'}})
}
const create = ['campaigns','create','--name','Fixture','--objective','TRAFFIC']

test('budgets that are not plain decimal amounts fail before delivery or preview', () => {
  for (const budget of [['100,000'], ['1,500.50'], ['$50'], ['50usd'], ['-5'], ['1e3'], ['abc'], ['.'], [' '], ['']]) {
    for (const preview of [[], ['--dry-run']]) {
      const result = run([...create, '--budget', ...budget, ...preview])
      assert.equal(result.status, 1, `${budget}: ${result.stdout}`)
      assert.equal(result.stderr.includes('FETCH_CALLED'), false, String(budget))
      assert.match(JSON.parse(result.stdout).error, /--budget must be/, String(budget))
    }
  }
})

test('a bare --budget flag fails instead of sending null', () => {
  const result = run([...create, '--budget'])
  assert.equal(result.status, 1, result.stdout)
  assert.equal(result.stderr.includes('FETCH_CALLED'), false)
  assert.match(JSON.parse(result.stdout).error, /--budget must be/)
})

test('plain decimal budgets are sent unchanged', () => {
  for (const [budget, sent] of [['100000', 100000], ['50.25', 50.25], ['.5', 0.5], ['7.', 7], [' 42 ', 42], ['0', 0]]) {
    const result = run([...create, '--budget', budget])
    assert.equal(result.status, 0, result.stderr)
    assert.equal(JSON.parse(result.stdout).body.budget, sent, budget)
  }
})

test('the budget stays optional', () => {
  const result = run(create)
  assert.equal(result.status, 0, result.stderr)
  assert.equal('budget' in JSON.parse(result.stdout).body, false)
})
