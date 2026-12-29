const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const path = require('node:path')
const original = path.resolve(__dirname, '../../scripts/check-integrations.mjs')

const REGISTRY = `# Marketing Tools Registry

## Verified Partners

<!-- PARTNERS:START -->
| Partner | Category | Guide |
|---------|----------|-------|
| ◆ Alpha | Widgets | [alpha.md](integrations/alpha.md) |
<!-- PARTNERS:END -->

## Tool Index

| Tool | Category | API | MCP | CLI | SDK | Guide |
|------|----------|:---:|:---:|:---:|:---:|-------|
| ◆ alpha | Widgets | ✓ | ✓ | ✓ | - | [alpha.md](integrations/alpha.md) |
| beta | Email | ✓ | - | [✓](clis/beta.js) | ✓ | [beta.md](integrations/beta.md) |
| gamma | Analytics | - | ✓ | - | - | [gamma.md](integrations/gamma.md) |

---

## By Category
`

const files = () => ({
  'tools/REGISTRY.md': REGISTRY,
  'tools/integrations/alpha.md': '# Alpha\n\n> **◆ Verified Partner integration.** Alpha sponsors Marketing Skills. This integration\n> is disclosed and vetted for fit. See [Verified Partners](../REGISTRY.md#verified-partners).\n\n## Capabilities\n',
  'tools/integrations/beta.md': '# Beta\n\nEmail tool.\n',
  'tools/integrations/gamma.md': '# Gamma\n\nAnalytics tool.\n',
  'tools/clis/beta.js': '#!/usr/bin/env node\n// stub CLI\n',
  'partners.json': JSON.stringify({ partners: [{ id: 'alpha', name: 'Alpha', integration: 'tools/integrations/alpha.md', active: true }] }, null, 2),
  'AGENTS.md': '- **MCP-enabled tools** (mirrors the registry\'s MCP column; the registry is the source of truth): alpha, gamma\n',
})

function makeRoot(content) {
  const root = mkdtempSync(path.join(tmpdir(), 'marketing-integrations-'))
  for (const [name, data] of Object.entries(content)) {
    const file = path.join(root, name)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, data)
  }
  mkdirSync(path.join(root, 'scripts'), { recursive: true })
  copyFileSync(original, path.join(root, 'scripts/check-integrations.mjs'))
  return root
}

function check(content, { args = [] } = {}) {
  const root = makeRoot(content)
  try {
    return spawnSync(process.execPath, [path.join(root, 'scripts/check-integrations.mjs'), ...args], { cwd: root, encoding: 'utf8', timeout: 20000 })
  } finally { rmSync(root, { recursive: true, force: true }) }
}

const fails = (result, pattern) => { assert.equal(result.status, 1, result.stdout + result.stderr); assert.match(result.stderr, pattern) }
const passes = (result) => { assert.equal(result.status, 0, result.stdout + result.stderr); assert.match(result.stdout, /registry consistent/) }

test('a consistent registry passes and reports its counts', () => {
  const result = check(files())
  passes(result)
  assert.match(result.stdout, /3 integration guides, 1 local CLI, 1 active partner, 2 MCP-enabled tools \(AGENTS\.md in sync\)/)
})

test('a Tool Index guide link to a missing file fails', () => {
  const content = files()
  delete content['tools/integrations/beta.md']
  fails(check(content), /tools\/REGISTRY\.md: Tool Index links integrations\/beta\.md, but tools\/integrations\/beta\.md does not exist/)
})

test('an orphan integration guide not in the Tool Index fails', () => {
  const content = files()
  content['tools/integrations/orphan.md'] = '# Orphan\n'
  fails(check(content), /tools\/integrations\/orphan\.md: not listed in the Tool Index/)
})

test('a local CLI missing from the Tool Index fails, and a CLI link to a missing file fails', () => {
  const extra = files()
  extra['tools/clis/extra.js'] = '#!/usr/bin/env node\n'
  fails(check(extra), /tools\/clis\/extra\.js: not linked from the Tool Index CLI column/)

  const broken = files()
  broken['tools/REGISTRY.md'] = broken['tools/REGISTRY.md'].replace('[✓](clis/beta.js)', '[✓](clis/missing.js)')
  fails(check(broken), /tools\/REGISTRY\.md: Tool Index links clis\/missing\.js, but tools\/clis\/missing\.js does not exist/)
  fails(check(broken), /tools\/clis\/beta\.js: not linked from the Tool Index CLI column/)
})

test('malformed Tool Index rows and cells fail', () => {
  const badCell = files()
  badCell['tools/REGISTRY.md'] = badCell['tools/REGISTRY.md'].replace('| beta | Email | ✓ | - |', '| beta | Email | yes | - |')
  fails(check(badCell), /Tool Index row "beta": API cell "yes" must be ✓ or -/)

  const badCli = files()
  badCli['tools/REGISTRY.md'] = badCli['tools/REGISTRY.md'].replace('[✓](clis/beta.js)', 'beta')
  fails(check(badCli), /Tool Index row "beta": CLI cell "beta" must be -, ✓, or \[✓\]\(clis\/<name>\.js\)/)

  const shortRow = files()
  shortRow['tools/REGISTRY.md'] = shortRow['tools/REGISTRY.md'].replace('| gamma | Analytics | - | ✓ | - | - | [gamma.md](integrations/gamma.md) |', '| gamma | Analytics | - | ✓ | - | [gamma.md](integrations/gamma.md) |')
  fails(check(shortRow), /Tool Index row has 6 columns, expected 7/)

  const badGuide = files()
  badGuide['tools/REGISTRY.md'] = badGuide['tools/REGISTRY.md'].replace('[gamma.md](integrations/gamma.md)', '[gamma.md](integrations/gamma.txt)')
  fails(check(badGuide), /Tool Index row gamma: guide cell .* must link to integrations\/<name>\.md/)
})

test('AGENTS.md MCP list drift fails in both directions', () => {
  const missing = files()
  missing['AGENTS.md'] = '- **MCP-enabled tools**: alpha\n'
  fails(check(missing), /AGENTS\.md: MCP-enabled tools list is missing gamma, which the Tool Index marks MCP ✓/)

  const extra = files()
  extra['AGENTS.md'] = '- **MCP-enabled tools**: alpha, beta, gamma\n'
  fails(check(extra), /AGENTS\.md: lists beta as MCP-enabled, but the Tool Index MCP column is -/)

  const absent = files()
  delete absent['AGENTS.md']
  fails(check(absent), /AGENTS\.md: not found/)
})

test('active partner guides need the disclosure header and ◆ Tool Index row', () => {
  const noHeader = files()
  noHeader['tools/integrations/alpha.md'] = '# Alpha\n\nAlpha sponsors Marketing Skills.\n'
  fails(check(noHeader), /tools\/integrations\/alpha\.md: active partner alpha guide is missing the "> \*\*◆ Verified Partner integration\.\*\*" disclosure header/)

  const lateHeader = files()
  lateHeader['tools/integrations/alpha.md'] = '# Alpha\n' + '\n'.repeat(12) + '> **◆ Verified Partner integration.** Alpha sponsors Marketing Skills.\n'
  fails(check(lateHeader), /active partner alpha guide is missing/)

  const noDiamond = files()
  noDiamond['tools/REGISTRY.md'] = noDiamond['tools/REGISTRY.md'].replace('| ◆ alpha | Widgets |', '| alpha | Widgets |')
  fails(check(noDiamond), /tools\/REGISTRY\.md: active partner alpha row \(alpha\) in the Tool Index needs the ◆ marker/)
})

test('the disclosure header and ◆ marker are reserved for active partners in partners.json', () => {
  const headerOnNeutral = files()
  headerOnNeutral['tools/integrations/beta.md'] = '# Beta\n\n> **◆ Verified Partner integration.** Beta sponsors Marketing Skills.\n'
  fails(check(headerOnNeutral), /tools\/integrations\/beta\.md: has the Verified Partner disclosure header but is not listed in partners\.json/)

  const strayDiamond = files()
  strayDiamond['tools/REGISTRY.md'] = strayDiamond['tools/REGISTRY.md'].replace('| gamma | Analytics |', '| ◆ gamma | Analytics |')
  fails(check(strayDiamond), /tools\/REGISTRY\.md: ◆ marker on gamma, but gamma\.md is not an active partner in partners\.json/)

  const inactive = files()
  inactive['partners.json'] = JSON.stringify({ partners: [{ id: 'alpha', name: 'Alpha', integration: 'tools/integrations/alpha.md', active: false }] })
  fails(check(inactive), /◆ marker on alpha, but alpha\.md is not an active partner in partners\.json/)
})

test('the Verified Partners table must match the active partners', () => {
  const missingRow = files()
  missingRow['tools/REGISTRY.md'] = missingRow['tools/REGISTRY.md'].replace('| ◆ Alpha | Widgets | [alpha.md](integrations/alpha.md) |\n', '')
  fails(check(missingRow), /tools\/REGISTRY\.md: Verified Partners table is missing alpha\.md \(run: node scripts\/sync-partners\.mjs\)/)

  const staleRow = files()
  staleRow['tools/REGISTRY.md'] = staleRow['tools/REGISTRY.md'].replace('<!-- PARTNERS:END -->', '| ◆ Delta | Old | [delta.md](integrations/delta.md) |\n<!-- PARTNERS:END -->')
  fails(check(staleRow), /Verified Partners table lists delta\.md, which is not an active partner in partners\.json/)

  const noMarkers = files()
  noMarkers['tools/REGISTRY.md'] = noMarkers['tools/REGISTRY.md'].replace('<!-- PARTNERS:START -->', '')
  fails(check(noMarkers), /missing <!-- PARTNERS:START --> \/ <!-- PARTNERS:END --> markers/)
})

test('partners.json entries need valid in-repo integration paths and active booleans', () => {
  const missing = files()
  missing['partners.json'] = JSON.stringify({ partners: [{ id: 'alpha', name: 'Alpha', integration: 'tools/integrations/missing.md', active: true }] })
  fails(check(missing), /partners\.json: alpha integration tools\/integrations\/missing\.md does not exist/)

  const traversal = files()
  traversal['partners.json'] = JSON.stringify({ partners: [{ id: 'alpha', name: 'Alpha', integration: 'tools/integrations/../REGISTRY.md', active: true }] })
  fails(check(traversal), /partners\.json: alpha integration "tools\/integrations\/\.\.\/REGISTRY\.md" must be tools\/integrations\/<name>\.md/)

  const noActive = files()
  noActive['partners.json'] = JSON.stringify({ partners: [{ id: 'alpha', name: 'Alpha', integration: 'tools/integrations/alpha.md' }] })
  fails(check(noActive), /partners\.json: partner alpha needs an active boolean/)
})

test('tracking links in guides fail, while API fields named utm_source pass', () => {
  const content = files()
  content['tools/integrations/beta.md'] = '# Beta\n\nCreate subscriber with `"utm_source": "api"` on the payload.\n\nSee [the launch](https://example.com/pricing?utm_source=newsletter&ref=abc).\n'
  fails(check(content), /tools\/integrations\/beta\.md: tracking parameter "utm_source" in https:\/\/example\.com\/pricing\?utm_source=newsletter&ref=abc/)

  const fieldsOnly = files()
  fieldsOnly['tools/integrations/beta.md'] = '# Beta\n\nPayload: {"utm_source": "api", "utm_medium": "email"}\n'
  passes(check(fieldsOnly))
})

test('--root checks another checkout', () => {
  const root = makeRoot(files())
  try {
    const result = spawnSync(process.execPath, [original, '--root', root], { encoding: 'utf8', timeout: 20000 })
    passes(result)
    const broken = path.join(root, 'tools/integrations/orphan.md')
    writeFileSync(broken, '# Orphan\n')
    const failed = spawnSync(process.execPath, [original, '--root', root], { encoding: 'utf8', timeout: 20000 })
    fails(failed, /orphan\.md: not listed in the Tool Index/)
  } finally { rmSync(root, { recursive: true, force: true }) }
})
