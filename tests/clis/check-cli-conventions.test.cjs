const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const path = require('node:path')
const original = path.resolve(__dirname, '../../scripts/check-cli-conventions.mjs')

const README = `# Marketing CLIs

## Authentication

| CLI | Environment Variable |
|-----|---------------------|
| \`alpha\` | \`ALPHA_API_KEY\` |
| \`beta\` | \`BETA_API_KEY\` |

## Security

Never hardcode API keys.

## Available CLIs

| CLI | Category | Tool |
|-----|----------|------|
| \`alpha.js\` | Ads | [Alpha](https://alpha.example) |
| \`beta.js\` | SEO | [Beta](https://beta.example) |

## HTTP request deadlines

Some notes.
`

const ALPHA = `#!/usr/bin/env node
const path = require('node:path')
const args = process.argv.slice(2)
if (!args.length) {
  console.log(JSON.stringify({ usage: 'alpha [--dry-run] [--timeout-ms 5000]', sep: path.sep }))
  process.exit(0)
}
`

const BETA = `#!/usr/bin/env node
const fs = require('fs')
const dryRun = process.argv.includes('dry-run')
const timeout = AbortSignal.timeout(120000)
if (!process.argv.slice(2).length) {
  console.log(JSON.stringify({ usage: 'beta', dryRun, timeout: timeout.constructor.name, fs: typeof fs.readFileSync }))
}
`

const baseFiles = () => ({
  'tools/clis/README.md': README,
  'tools/clis/alpha.js': ALPHA,
  'tools/clis/beta.js': BETA,
})

function makeRoot(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'marketing-cli-conventions-'))
  for (const [name, data] of Object.entries(files)) {
    const file = path.join(root, name)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, data)
  }
  mkdirSync(path.join(root, 'scripts'), { recursive: true })
  copyFileSync(original, path.join(root, 'scripts/check-cli-conventions.mjs'))
  return root
}

function check(files, { args = [] } = {}) {
  const root = makeRoot(files)
  try {
    return spawnSync(process.execPath, [path.join(root, 'scripts/check-cli-conventions.mjs'), ...args], { cwd: root, encoding: 'utf8', timeout: 30000 })
  } finally { rmSync(root, { recursive: true, force: true }) }
}

const fails = (result, pattern) => { assert.equal(result.status, 1, result.stdout + result.stderr); assert.match(result.stderr, pattern) }
const passes = (result) => { assert.equal(result.status, 0, result.stdout + result.stderr); assert.match(result.stdout, /CLIs? follows? conventions/) }

test('conforming CLIs pass the static and no-argument usage checks', () => {
  const result = check(baseFiles())
  passes(result)
  assert.match(result.stdout, /✓ 2 CLIs follow conventions: README tables in sync, zero-dependency, dry-run and request deadline declared, no-argument usage exits 0/)
})

test('--static skips running each CLI', () => {
  const files = baseFiles()
  files['tools/clis/alpha.js'] = ALPHA.replace('process.exit(0)', 'process.exit(1)')
  fails(check(files), /tools\/clis\/alpha\.js: exited 1 when run with no arguments/)
  passes(check(files, { args: ['--static'] }))
  assert.match(check(files, { args: ['--static'] }).stdout, /request deadline declared\n$/)
})

test('README tables must list every CLI exactly once and point at existing files', () => {
  const missingAvailable = baseFiles()
  missingAvailable['tools/clis/README.md'] = missingAvailable['tools/clis/README.md'].replace('| `beta.js` | SEO | [Beta](https://beta.example) |\n', '')
  fails(check(missingAvailable), /tools\/clis\/README\.md: Available CLIs table is missing beta\.js/)

  const missingAuth = baseFiles()
  missingAuth['tools/clis/README.md'] = missingAuth['tools/clis/README.md'].replace('| `beta` | `BETA_API_KEY` |\n', '')
  fails(check(missingAuth), /tools\/clis\/README\.md: Authentication table is missing beta/)

  const ghost = baseFiles()
  ghost['tools/clis/README.md'] = ghost['tools/clis/README.md'].replace('| `beta.js` | SEO |', '| `ghost.js` | SEO | [Ghost](https://ghost.example) |\n| `beta.js` | SEO |')
  fails(check(ghost), /tools\/clis\/README\.md: Available CLIs table lists ghost\.js, but tools\/clis\/ghost\.js does not exist/)

  const ghostAuth = baseFiles()
  ghostAuth['tools/clis/README.md'] = ghostAuth['tools/clis/README.md'].replace('| `beta` | `BETA_API_KEY` |', '| `beta` | `BETA_API_KEY` |\n| `phantom` | `PHANTOM_API_KEY` |')
  fails(check(ghostAuth), /tools\/clis\/README\.md: Authentication table lists phantom, but tools\/clis\/phantom\.js does not exist/)

  const duplicate = baseFiles()
  duplicate['tools/clis/README.md'] = duplicate['tools/clis/README.md'].replace('| `beta.js` | SEO | [Beta](https://beta.example) |', '| `beta.js` | SEO | [Beta](https://beta.example) |\n| `beta.js` | SEO | [Beta](https://beta.example) |')
  fails(check(duplicate), /tools\/clis\/README\.md: Available CLIs table lists beta\.js more than once/)
})

test('an unlisted CLI file fails both README table checks', () => {
  const files = baseFiles()
  files['tools/clis/gamma.js'] = ALPHA
  const result = check(files)
  fails(result, /tools\/clis\/README\.md: Available CLIs table is missing gamma\.js/)
  fails(result, /tools\/clis\/README\.md: Authentication table is missing gamma/)
})

test('missing README file or sections are reported', () => {
  const noReadme = baseFiles()
  delete noReadme['tools/clis/README.md']
  fails(check(noReadme), /tools\/clis\/README\.md: not found/)

  const noSections = baseFiles()
  noSections['tools/clis/README.md'] = '# Marketing CLIs\n\nNothing here.\n'
  const result = check(noSections)
  fails(result, /tools\/clis\/README\.md: missing the ## Available CLIs section/)
  fails(result, /tools\/clis\/README\.md: missing the ## Authentication section/)
})

test('CLIs may import only Node built-ins', () => {
  for (const [snippet, spec] of [
    ["const axios = require('axios')", 'axios'],
    ["import chalk from 'chalk'", 'chalk'],
    ["const x = await import('lodash')", 'lodash'],
    ["const helper = require('./helper.js')", './helper.js'],
  ]) {
    const files = baseFiles()
    files['tools/clis/alpha.js'] = snippet + '\n' + ALPHA
    fails(check(files, { args: ['--static'] }), new RegExp(`tools/clis/alpha\\.js: non-builtin import ${JSON.stringify(spec).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))
  }
  const allowed = baseFiles()
  allowed['tools/clis/alpha.js'] = ALPHA.replace("const path = require('node:path')", "const fs = require('fs')\nconst path = require('node:path')")
  passes(check(allowed, { args: ['--static'] }))
})

test('each CLI must have a dry-run mode', () => {
  const files = baseFiles()
  files['tools/clis/alpha.js'] = "#!/usr/bin/env node\nconsole.log(JSON.stringify({ usage: 'alpha [--timeout-ms 5000]' }))\n"
  fails(check(files, { args: ['--static'] }), /tools\/clis\/alpha\.js: no dry-run mode found/)
})

test('each CLI must declare a request deadline unless exempt', () => {
  const files = baseFiles()
  files['tools/clis/alpha.js'] = "#!/usr/bin/env node\n// --dry-run\nconsole.log(JSON.stringify({ usage: 'alpha' }))\n"
  fails(check(files, { args: ['--static'] }), /tools\/clis\/alpha\.js: no request deadline found \(--timeout-ms or AbortSignal\.timeout\)/)

  const exempt = baseFiles()
  exempt['tools/clis/truelist.js'] = "#!/usr/bin/env node\n// --dry-run\nconsole.log(JSON.stringify({ usage: 'truelist' }))\n"
  delete exempt['tools/clis/alpha.js']
  exempt['tools/clis/README.md'] = README
    .replace('| `alpha` | `ALPHA_API_KEY` |\n', '| `truelist` | `TRUELIST_API_KEY` |\n')
    .replace('| `alpha.js` | Ads | [Alpha](https://alpha.example) |\n', '| `truelist.js` | Email Verification | [Truelist](https://truelist.io) |\n')
  passes(check(exempt))
})

test('a syntax error fails the syntax check and skips the no-argument run for that CLI', () => {
  const files = baseFiles()
  files['tools/clis/alpha.js'] = 'const = ;\n'
  const result = check(files)
  fails(result, /tools\/clis\/alpha\.js: syntax check failed:/)
  assert.doesNotMatch(result.stderr, /alpha\.js: (exited|printed nothing)/)
})

test('a CLI that fails or prints nothing with no arguments fails unless --static is used', () => {
  const failsRun = baseFiles()
  failsRun['tools/clis/alpha.js'] = ALPHA.replace('process.exit(0)', 'process.exit(1)')
  fails(check(failsRun), /tools\/clis\/alpha\.js: exited 1 when run with no arguments/)
  passes(check(failsRun, { args: ['--static'] }))

  const silent = baseFiles()
  silent['tools/clis/beta.js'] = BETA.replace("console.log(JSON.stringify({ usage: 'beta', dryRun, timeout: timeout.constructor.name, fs: typeof fs.readFileSync }))", '')
  fails(check(silent), /tools\/clis\/beta\.js: printed nothing when run with no arguments/)
  passes(check(silent, { args: ['--static'] }))
})

test('--root checks another checkout', () => {
  const root = makeRoot(baseFiles())
  try {
    const ok = spawnSync(process.execPath, [original, '--root', root, '--static'], { encoding: 'utf8', timeout: 30000 })
    passes(ok)
    writeFileSync(path.join(root, 'tools/clis/README.md'), README + '\n')
    writeFileSync(path.join(root, 'tools/clis/extra.js'), ALPHA)
    const bad = spawnSync(process.execPath, [original, '--root', root, '--static'], { encoding: 'utf8', timeout: 30000 })
    fails(bad, /Available CLIs table is missing extra\.js/)
  } finally { rmSync(root, { recursive: true, force: true }) }
})
