const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const path = require('node:path')

const cli = path.resolve(__dirname, '../../tools/clis/partnerstack.js')
function run(args) {
  const source = `global.fetch = async () => { throw new Error('Unexpected network request') };
    process.argv = ['node', ${JSON.stringify(cli)}, ...${JSON.stringify(args)}]; require(${JSON.stringify(cli)});`
  const result = spawnSync(process.execPath, ['-e', source], {
    encoding: 'utf8', timeout: 5000,
    env: { ...process.env, PARTNERSTACK_PUBLIC_KEY: 'owned-public', PARTNERSTACK_SECRET_KEY: 'owned-secret' },
  })
  return { status: result.status, output: JSON.parse(result.stdout) }
}

const centsCommands = [
  ['transactions', 'create', '--customer-key', 'cust_owned', '--currency', 'USD'],
  ['rewards', 'create', '--partner-key', 'part_owned'],
]
const dealCommands = [
  ['deals', 'create', '--partner-key', 'part_owned', '--name', 'Owned deal'],
  ['deals', 'update', '--key', 'deal_owned'],
]

function assertRejected(command, amount) {
  const { status, output } = run([...command, '--amount', ...amount, '--dry-run'])
  const label = `${command.slice(0, 2).join(' ')} --amount ${amount.join(' ')}`
  assert.equal(status, 1, label)
  assert.match(output.error, /--amount/, label)
}

test('cents amounts that would be sent as a different number or null are rejected', () => {
  for (const command of centsCommands) {
    // An empty list is a bare flag, which the parser reads as true (Number(true) === 1).
    for (const amount of [[], ['12.50'], ['1,500'], ['$50'], ['1e3'], ['9007199254740993']]) assertRejected(command, amount)
  }
})

test('deal amounts that would be sent as 1 or null are rejected', () => {
  for (const command of dealCommands) {
    for (const amount of [[], ['1,500'], ['$50']]) assertRejected(command, amount)
  }
})

test('valid amounts are sent unchanged', () => {
  for (const command of centsCommands) {
    assert.equal(run([...command, '--amount', '9900', '--dry-run']).output.body.amount, 9900)
  }
  for (const command of dealCommands) {
    assert.equal(run([...command, '--amount', '1500.50', '--dry-run']).output.body.amount, 1500.5)
  }
})
