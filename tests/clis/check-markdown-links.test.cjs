const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const path = require('node:path')
const original = path.resolve(__dirname, '../../scripts/check-markdown-links.mjs')

function makeRoot(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'marketing-links-'))
  for (const [name, data] of Object.entries(files)) {
    const file = path.join(root, name)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, data)
  }
  mkdirSync(path.join(root, 'scripts'), { recursive: true })
  copyFileSync(original, path.join(root, 'scripts/check-markdown-links.mjs'))
  return root
}

function check(files, { args = [] } = {}) {
  const root = makeRoot(files)
  try {
    return spawnSync(process.execPath, [path.join(root, 'scripts/check-markdown-links.mjs'), ...args], { cwd: root, encoding: 'utf8', timeout: 20000 })
  } finally { rmSync(root, { recursive: true, force: true }) }
}

const pass = (result) => assert.equal(result.status, 0, result.stdout + result.stderr)
const fail = (result, pattern) => { assert.equal(result.status, 1, result.stdout + result.stderr); assert.match(result.stderr, pattern) }

test('relative links to files, directories, anchors and percent-encoded names resolve', () => {
  const result = check({
    'README.md': '# Root\n\nSee [the skill](skills/example/SKILL.md) and [the folder](skills/example/).\n',
    'skills/example/SKILL.md': [
      '# Example',
      'See [reference](references/guide.md), [guide v2](references/guide%20v2.md), [anchor](#section), [query](references/guide.md?raw=1#top) and [root](/pricing).',
      'Back to [README](../../README.md "Home").',
    ].join('\n'),
    'skills/example/references/guide.md': '# Guide\n\n[Up](../SKILL.md)\n',
    'skills/example/references/guide v2.md': '# Guide v2\n',
  })
  pass(result)
  assert.match(result.stdout, /✓ 4 markdown file\(s\) checked: 7 relative links resolve/)
})

test('broken links fail with the file, line and target', () => {
  const result = check({
    'skills/example/SKILL.md': '# Example\n\nFine: [ok](references/ok.md)\n\nBroken: [missing](references/missing.md) and [other](references/nope.md#part).\n',
    'skills/example/references/ok.md': '# Ok\n',
  })
  fail(result, /skills\/example\/SKILL\.md:5: broken relative link "references\/missing\.md"/)
  fail(result, /skills\/example\/SKILL\.md:5: broken relative link "references\/nope\.md#part"/)
  assert.match(result.stderr, /2 broken relative link\(s\) in 2 markdown file\(s\)/)
})

test('fenced code blocks and inline code spans are ignored', () => {
  const result = check({
    'tools/integrations/demo.md': [
      '# Demo',
      '',
      'Inline `[example](missing.md)` and ``[nested `tick`](missing2.md)`` are ignored.',
      '',
      '```md',
      '[fenced](missing3.md)',
      '```',
      '',
      '~~~',
      '[tilde fence](missing4.md)',
      '~~~',
      '',
      'Real [guide](real.md).',
    ].join('\n'),
    'tools/integrations/real.md': '# Real\n',
  })
  pass(result)
  assert.match(result.stdout, /1 relative links resolve/)
})

test('external URLs, mailto links, root-absolute paths and anchors are skipped', () => {
  const result = check({
    'README.md': [
      '[web](https://example.com/missing)',
      '[mail](mailto:hi@example.com)',
      '[site](/features/analytics)',
      '[protocol relative](//cdn.example.com/file.js)',
      '[anchor](#local)',
    ].join('\n'),
  })
  pass(result)
  assert.match(result.stdout, /0 relative links resolve/)
})

test('images, nested image links and titles are checked', () => {
  const result = check({
    'docs/page.md': '# Page\n\n![logo](assets/logo.svg)\n[![badge](assets/missing.svg)](https://example.com)\n![shot](assets/shot.png "Screenshot")\n',
    'docs/assets/logo.svg': '<svg/>',
    'docs/assets/shot.png': 'png',
  })
  fail(result, /docs\/page\.md:4: broken relative link "assets\/missing\.svg"/)
  assert.doesNotMatch(result.stderr, /logo\.svg|shot\.png/)
})

test('reference-style definitions are checked; footnote definitions are not', () => {
  const result = check({
    'skills/example/SKILL.md': '# Example\n\nRead the [guide][g].\n\n[g]: references/missing.md\n[^1]: footnote text\n',
  })
  fail(result, /skills\/example\/SKILL\.md:5: broken relative link "references\/missing\.md"/)
  assert.doesNotMatch(result.stderr, /footnote/)
})

test('balanced parentheses in a local filename resolve', () => {
  const result = check({
    'docs/page.md': '# Page\n\n[spec](guide%20(v2).md)\n',
    'docs/guide (v2).md': '# Guide\n',
  })
  pass(result)
  assert.match(result.stdout, /1 relative links resolve/)
})

test('all scanned roots are checked and .git / non-markdown files are ignored', () => {
  const result = check({
    'AGENTS.md': '[broken](missing-root.md)\n',
    'CONTRIBUTING.md': '[ok](AGENTS.md)\n',
    '.github/pull_request_template.md': '[broken](missing-template.md)\n',
    'evals/triggers/README.md': '[broken](missing-eval.md)\n',
    'docs/guide.md': '[broken](missing-doc.md)\n',
    'skills/a/SKILL.md': '[broken](missing-skill.md)\n',
    'tools/a/README.md': '[broken](missing-tool.md)\n',
    '.git/notes.md': '[ignored](missing-git.md)\n',
    'skills/a/notes.txt': '[ignored](missing-txt.md)\n',
  })
  assert.equal(result.status, 1, result.stdout + result.stderr)
  for (const expected of ['AGENTS.md:1', '.github/pull_request_template.md:1', 'evals/triggers/README.md:1', 'docs/guide.md:1', 'skills/a/SKILL.md:1', 'tools/a/README.md:1']) {
    assert.ok(result.stderr.includes(`${expected}: broken relative link`), `expected ${expected} in:\n${result.stderr}`)
  }
  assert.doesNotMatch(result.stderr, /CONTRIBUTING|missing-git|missing-txt/)
})

test('--root checks another checkout from the original script location', () => {
  const root = makeRoot({ 'docs/a.md': '[b](b.md)\n', 'docs/b.md': '# B\n' })
  try {
    const ok = spawnSync(process.execPath, [original, '--root', root], { encoding: 'utf8', timeout: 20000 })
    pass(ok)
    writeFileSync(path.join(root, 'docs/a.md'), '[gone](gone.md)\n')
    const bad = spawnSync(process.execPath, [original, '--root', root], { encoding: 'utf8', timeout: 20000 })
    fail(bad, /docs\/a\.md:1: broken relative link "gone\.md"/)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test('a missing --root directory exits 2', () => {
  const result = spawnSync(process.execPath, [original, '--root', path.join(tmpdir(), 'marketing-links-does-not-exist-xyz')], { encoding: 'utf8', timeout: 20000 })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /not a directory/)
})
