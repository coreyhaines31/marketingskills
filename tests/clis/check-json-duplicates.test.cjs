const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync, execFileSync } = require('node:child_process')
const { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const path = require('node:path')
const original = path.resolve(__dirname, '../../scripts/check-json-duplicates.mjs')

// Runs the check in a scratch git repo. `files` are tracked; `untracked` are written but not added.
function check(files, { untracked = {}, args = [] } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), 'marketing-json-'))
  const write = (name, data) => { const p = path.join(root, name); mkdirSync(path.dirname(p), {recursive:true}); writeFileSync(p, data) }
  try {
    for (const [name, content] of Object.entries(files)) write(name, content)
    mkdirSync(path.join(root, 'scripts'), {recursive:true})
    copyFileSync(original, path.join(root, 'scripts/check-json-duplicates.mjs'))
    execFileSync('git', ['init', '-q'], {cwd:root})
    execFileSync('git', ['add', '.'], {cwd:root})
    for (const [name, content] of Object.entries(untracked)) write(name, content)
    return spawnSync(process.execPath, [path.join(root, 'scripts/check-json-duplicates.mjs'), ...args], {cwd:root, encoding:'utf8', timeout:20000})
  } finally { rmSync(root, {recursive:true, force:true}) }
}
const fails = (result, pattern) => { assert.equal(result.status, 1, result.stdout + result.stderr); assert.match(result.stderr, pattern) }
const passes = (result) => { assert.equal(result.status, 0, result.stdout + result.stderr); assert.match(result.stdout, /no duplicate keys/) }

test('the manifest shape from #1171 fails at each repeated key', () => {
  const manifest = '{\n  "name": "x",\n\n  "version": "2.14.50",\n\n  "version": "2.14.51",\n  "license": "MIT"\n}\n'
  const result = check({'.codex-plugin/plugin.json': manifest})
  fails(result, /\.codex-plugin\/plugin\.json:6:3: duplicate key "version" in \$ \(first at line 4\)/)
  assert.match(result.stderr, /1 problem\(s\)/)
})

test('a duplicate inside a nested object is reported with its path', () => {
  fails(check({'m.json': '{"metadata": {"version": "1", "version": "2"}}'}), /m\.json:1:31: duplicate key "version" in \$\.metadata/)
  fails(check({'m.json': '{"plugins": [{"name": "a"}, {"name": "b", "name": "c"}]}'}), /duplicate key "name" in \$\.plugins\[1\]/)
})

test('the same key in different objects, or as a value, is not a duplicate', () => {
  passes(check({'m.json': '{"version": "1", "metadata": {"version": "1"}, "plugins": [{"version": "1"}, {"version": "1"}]}'}))
  passes(check({'m.json': '{"a": "version", "b": "version", "c": ["version", "version"]}'}))
})

test('keys are compared after decoding escapes', () => {
  fails(check({'m.json': '{"version": "1", "versio\\u006e": "2"}'}), /duplicate key "version"/)
  passes(check({'m.json': '{"Version": "1", "version": "2"}'}))
})

test('invalid JSON fails instead of passing silently', () => {
  fails(check({'m.json': '{"a": 1,}'}), /m\.json:1:9: invalid JSON: expected a string key/)
  fails(check({'m.json': '{"a": 1} {"b": 2}'}), /invalid JSON: unexpected content after the JSON value/)
  fails(check({'m.json': '// comment\n{}'}), /m\.json:1:1: invalid JSON/)
})

test('with no arguments it checks tracked .json files only; with arguments, only those files', () => {
  const dup = '{"a": 1, "a": 2}'
  passes(check({'ok.json': '{}'}, {untracked: {'scratch.json': dup}}))
  fails(check({'deep/dir/bad.json': dup}), /deep\/dir\/bad\.json:1:10: duplicate key "a"/)
  passes(check({'ok.json': '{}', 'bad.json': dup}, {args: ['ok.json']}))
})
