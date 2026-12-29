const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const script = path.resolve(__dirname, '../../scripts/compare-evals.mjs')
const load = () => import(pathToFileURL(script).href)

const row = (id, outcome, expect = ['cro'], kind = 'direct') => ({ id, run: 1, kind, expect, outcome, pick: outcome === 'pass' ? expect[0] : null })

function writeReport(dir, name, data) {
  const file = path.join(dir, name)
  fs.writeFileSync(file, JSON.stringify(data))
  return file
}

function withTemp(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'compare-evals-'))
  try { return fn(dir) } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}

test('compareReports computes summary deltas, fixes, regressions and per-skill changes', async () => {
  const { compareReports } = await load()
  const before = {
    label: 'before',
    rows: [
      row('cro-a', 'pass'),
      row('cro-b', 'wrong-skill'),
      row('copy-a', 'pass', ['copywriting']),
      row('none-a', 'pass', [], 'none'),
      row('pricing-a', 'wrong-skill', ['pricing']),
    ],
  }
  const after = {
    label: 'after',
    rows: [
      row('cro-a', 'pass'),
      row('cro-b', 'pass'),
      row('copy-a', 'pass', ['copywriting']),
      row('none-a', 'pass', [], 'none'),
      row('pricing-a', 'pass', ['pricing']),
    ],
  }
  const result = compareReports(before, after)
  assert.equal(result.before.summary.pass, 60)
  assert.equal(result.after.summary.pass, 100)
  assert.equal(result.before.summary.positives.pass, 50)
  assert.equal(result.after.summary.positives.pass, 100)
  assert.equal(result.deltas.pass, 40)
  assert.equal(result.deltas.positives_pass, 50)
  assert.equal(result.deltas.errors, 0)
  assert.deepEqual(result.regressed, [])
  assert.deepEqual(result.fixed.map((f) => f.id).sort(), ['cro-b', 'pricing-a'])
  const pricing = result.per_skill.find((s) => s.skill === 'pricing')
  assert.deepEqual({ before: pricing.before, after: pricing.after, delta: pricing.delta }, {
    before: { n: 1, pass: 0, rate: 0 },
    after: { n: 1, pass: 1, rate: 100 },
    delta: 100,
  })
  const byKind = Object.fromEntries(result.by_kind.map((k) => [k.kind, k]))
  assert.equal(byKind.none.delta, 0)
  assert.equal(byKind.direct.delta, 50)
  assert.equal(result.shared_ids, 5)
})

test('a prompt that falls from pass to wrong-skill is listed as a regression', async () => {
  const { compareReports } = await load()
  const before = { label: 'before', rows: [row('a', 'pass'), row('b', 'pass'), row('c', 'pass')] }
  const after = { label: 'after', rows: [row('a', 'pass'), row('b', 'wrong-skill'), row('c', 'no-trigger')] }
  const result = compareReports(before, after)
  assert.equal(result.deltas.pass, -66.7)
  assert.deepEqual(result.fixed, [])
  assert.deepEqual(result.regressed.map((r) => r.id).sort(), ['b', 'c'])
  const b = result.regressed.find((r) => r.id === 'b')
  assert.equal(b.before.rate, 100)
  assert.equal(b.after.rate, 0)
  assert.deepEqual(b.after.outcomes, { 'wrong-skill': 1 })
})

test('repeated runs compare pass counts per prompt id and leave errors out of the pass rate', async () => {
  const { compareReports } = await load()
  const before = {
    label: 'before',
    rows: [
      { id: 'a', run: 1, kind: 'direct', expect: ['cro'], outcome: 'pass', pick: 'cro' },
      { id: 'a', run: 2, kind: 'direct', expect: ['cro'], outcome: 'error', pick: null, error: 'timeout' },
      { id: 'b', run: 1, kind: 'direct', expect: ['cro'], outcome: 'pass', pick: 'cro' },
      { id: 'b', run: 2, kind: 'direct', expect: ['cro'], outcome: 'pass', pick: 'cro' },
    ],
  }
  const after = {
    label: 'after',
    rows: [
      { id: 'a', run: 1, kind: 'direct', expect: ['cro'], outcome: 'pass', pick: 'cro' },
      { id: 'a', run: 2, kind: 'direct', expect: ['cro'], outcome: 'pass', pick: 'cro' },
      { id: 'b', run: 1, kind: 'direct', expect: ['cro'], outcome: 'pass', pick: 'cro' },
      { id: 'b', run: 2, kind: 'direct', expect: ['cro'], outcome: 'wrong-skill', pick: 'pricing' },
    ],
  }
  const result = compareReports(before, after)
  assert.equal(result.before.summary.errors, 1)
  assert.equal(result.after.summary.errors, 0)
  assert.equal(result.deltas.errors, -1)
  // a: 1/1 -> 2/2 is not a pass-rate change, so it is not listed as fixed.
  assert.deepEqual(result.fixed, [])
  // b: 2/2 -> 1/2 regresses.
  assert.deepEqual(result.regressed.map((r) => [r.id, r.before.pass, r.before.total, r.after.pass, r.after.total]), [['b', 2, 2, 1, 2]])
  assert.equal(result.before.summary.positives.pass, 100)
  assert.equal(result.after.summary.positives.pass, 75)
})

test('prompt ids present in only one report are reported, not compared', async () => {
  const { compareReports } = await load()
  const before = { rows: [row('shared', 'pass'), row('old-only', 'pass')] }
  const after = { rows: [row('shared', 'pass'), row('new-only', 'wrong-skill')] }
  const result = compareReports(before, after)
  assert.deepEqual(result.only_before, ['old-only'])
  assert.deepEqual(result.only_after, ['new-only'])
  assert.equal(result.shared_ids, 1)
  assert.deepEqual(result.fixed, [])
  assert.deepEqual(result.regressed, [])
})

test('CLI prints a readable text comparison and accepts --json and --markdown', () => withTemp((dir) => {
  const before = writeReport(dir, 'baseline.json', { label: 'baseline', model: 'sonnet', rows: [row('cro-a', 'pass'), row('cro-b', 'no-trigger'), row('none-a', 'pass', [], 'none')] })
  const after = writeReport(dir, 'variant.json', { label: 'variant', model: 'sonnet', rows: [row('cro-a', 'pass'), row('cro-b', 'pass'), row('none-a', 'pass', [], 'none')] })

  const text = spawnSync(process.execPath, [script, '--before', before, '--after', after], { encoding: 'utf8' })
  assert.equal(text.status, 0, text.stderr)
  assert.match(text.stdout, /Trigger eval comparison: baseline -> variant/)
  assert.match(text.stdout, /Overall pass\s+66\.7%\s+100%\s+\+33\.3 pts/)
  assert.match(text.stdout, /Fixed prompts \(1\):\n  cro-b: 0\/1 -> 1\/1/)
  assert.match(text.stdout, /Regressed prompts \(0\): none/)

  const json = spawnSync(process.execPath, [script, '--before', before, '--after', after, '--json'], { encoding: 'utf8' })
  assert.equal(json.status, 0, json.stderr)
  const parsed = JSON.parse(json.stdout)
  assert.equal(parsed.deltas.pass, 33.3)
  assert.equal(parsed.before.label, 'baseline')
  assert.deepEqual(parsed.fixed.map((f) => f.id), ['cro-b'])

  const md = spawnSync(process.execPath, [script, '--before', before, '--after', after, '--markdown'], { encoding: 'utf8' })
  assert.equal(md.status, 0, md.stderr)
  assert.match(md.stdout, /^### Trigger eval: baseline -> variant/m)
  assert.match(md.stdout, /\| Overall pass \| 66\.7% \| 100% \| \+33\.3 pts \|/)
  assert.match(md.stdout, /\*\*Fixed prompts \(1\):\*\* `cro-b` \(0\/1 -> 1\/1\)/)
  assert.match(md.stdout, /\*\*Regressed prompts \(0\):\*\* none/)
}))

test('--fail-on-regression exits 1 only when the overall pass rate drops or a prompt regresses', () => withTemp((dir) => {
  const same = writeReport(dir, 'same.json', { label: 'same', rows: [row('a', 'pass')] })
  const better = writeReport(dir, 'better.json', { label: 'better', rows: [row('a', 'pass'), row('b', 'pass')] })
  const worse = writeReport(dir, 'worse.json', { label: 'worse', rows: [row('a', 'pass'), row('b', 'wrong-skill')] })

  const ok = spawnSync(process.execPath, [script, '--before', same, '--after', better, '--fail-on-regression'], { encoding: 'utf8' })
  assert.equal(ok.status, 0, ok.stderr)

  const regressed = spawnSync(process.execPath, [script, '--before', better, '--after', worse, '--fail-on-regression'], { encoding: 'utf8' })
  assert.equal(regressed.status, 1)
  assert.match(regressed.stderr, /regression detected/)

  const withoutFlag = spawnSync(process.execPath, [script, '--before', better, '--after', worse], { encoding: 'utf8' })
  assert.equal(withoutFlag.status, 0)
}))

test('labels fall back to file names when a report has none', () => withTemp((dir) => {
  const before = writeReport(dir, 'heldout4-current.json', { rows: [row('a', 'pass')] })
  const after = writeReport(dir, 'heldout4-proposed.json', { rows: [row('a', 'pass')] })
  const result = spawnSync(process.execPath, [script, '--before', before, '--after', after], { encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Trigger eval comparison: heldout4-current -> heldout4-proposed/)
  assert.match(result.stdout, /Per-skill changes \(positives\): none/)
}))

test('bad usage, unreadable files, invalid JSON and non-report files exit 2', () => withTemp((dir) => {
  const ok = writeReport(dir, 'ok.json', { rows: [row('a', 'pass')] })
  const missingArgs = spawnSync(process.execPath, [script, '--before', ok], { encoding: 'utf8' })
  assert.equal(missingArgs.status, 2)
  assert.match(missingArgs.stderr, /Usage: node scripts\/compare-evals\.mjs/)

  const unknown = spawnSync(process.execPath, [script, '--before', ok, '--after', ok, '--bogus'], { encoding: 'utf8' })
  assert.equal(unknown.status, 2)
  assert.match(unknown.stderr, /Unknown argument: --bogus/)

  const missingFlagValue = spawnSync(process.execPath, [script, '--before', '--after', ok], { encoding: 'utf8' })
  assert.equal(missingFlagValue.status, 2)
  assert.match(missingFlagValue.stderr, /--before needs a file path/)

  const unreadable = spawnSync(process.execPath, [script, '--before', path.join(dir, 'nope.json'), '--after', ok], { encoding: 'utf8' })
  assert.equal(unreadable.status, 2)
  assert.match(unreadable.stderr, /cannot read before report/)

  const badJson = path.join(dir, 'bad.json')
  fs.writeFileSync(badJson, '{not json')
  const invalid = spawnSync(process.execPath, [script, '--before', ok, '--after', badJson], { encoding: 'utf8' })
  assert.equal(invalid.status, 2)
  assert.match(invalid.stderr, /cannot read after report/)

  const notReport = writeReport(dir, 'other.json', { hello: 'world' })
  const shape = spawnSync(process.execPath, [script, '--before', ok, '--after', notReport], { encoding: 'utf8' })
  assert.equal(shape.status, 2)
  assert.match(shape.stderr, /after report is missing a rows array/)

  const help = spawnSync(process.execPath, [script, '--help'], { encoding: 'utf8' })
  assert.equal(help.status, 0)
  assert.match(help.stdout, /--fail-on-regression/)
}))
