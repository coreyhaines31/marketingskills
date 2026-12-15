const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const path = require('node:path')
const script = path.resolve(__dirname, '../../scripts/check-readme-badges.mjs')

function check(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'marketing-badges-'))
  try {
    for (const [name, content] of Object.entries(files)) { const p = path.join(root, name); mkdirSync(path.dirname(p), {recursive:true}); writeFileSync(p, content) }
    return spawnSync(process.execPath, [script, '--root', root], {encoding:'utf8', timeout:20000})
  } finally { rmSync(root, {recursive:true, force:true}) }
}
const tags = (content) => `utm_source=github&utm_medium=readme&utm_campaign=readme-badges&utm_content=marketingskills_${content}`
const BADGE = `[![Marketing Skills](https://marketing-skills.com/badge/badge.svg)](https://marketing-skills.com/?${tags('badge')})`
const SUBSCRIBE = `[![Subscribe to Swipe Files](https://marketing-skills.com/badge/subscribe.svg)](https://swipefiles.com/?${tags('subscribe')})`
const FOOTER = `[![Marketing Skills. Built by Corey Haines.](https://marketing-skills.com/badge/footer.svg)](https://marketing-skills.com/?${tags('footer')})`
const readme = (...links) => `# Title\n\n${links.join(' ')}\n\nIntro.\n`
const skill = (body) => `---\nname: example\ndescription: Use when testing.\n---\n${body}\n`
const fails = (result, pattern) => { assert.equal(result.status, 1, result.stdout + result.stderr); assert.match(result.stderr, pattern) }
const passes = (result) => { assert.equal(result.status, 0, result.stdout + result.stderr); assert.match(result.stdout, /README badge links tagged/) }

test('the real repo passes', () => {
  const result = spawnSync(process.execPath, [script], {encoding:'utf8', timeout:20000})
  passes(result)
})

test('a README with all three tagged links passes', () => {
  passes(check({'README.md': readme(BADGE, SUBSCRIBE, FOOTER)}))
})

test('a missing link fails', () => {
  fails(check({'README.md': readme(BADGE, SUBSCRIBE)}), /missing the footer link/)
  fails(check({'README.md': readme(SUBSCRIBE, FOOTER)}), /missing the badge link/)
})

test('a link without its UTM tags fails', () => {
  fails(check({'README.md': readme(BADGE, SUBSCRIBE.replace('&utm_campaign=readme-badges', ''), FOOTER)}), /subscribe link needs utm_campaign=readme-badges/)
  fails(check({'README.md': readme(BADGE.replace('utm_source=github&', ''), SUBSCRIBE, FOOTER)}), /badge link needs utm_source=github/)
})

test('a link with the wrong utm_content or host fails', () => {
  fails(check({'README.md': readme(BADGE, SUBSCRIBE, FOOTER.replace('marketingskills_footer', 'marketingskills_badge'))}), /footer link needs utm_content=marketingskills_footer \(has utm_content=marketingskills_badge\)/)
  fails(check({'README.md': readme(BADGE, SUBSCRIBE.replace('swipefiles.com/?', 'example.com/?'), FOOTER)}), /subscribe link should point to swipefiles\.com/)
})

test('a SKILL.md carrying the README tags fails with its line', () => {
  const files = {'README.md': readme(BADGE, SUBSCRIBE, FOOTER)}
  fails(check({...files, 'skills/example/SKILL.md': skill(`See [site](https://marketing-skills.com/?${tags('badge')}).`)}), /skills\/example\/SKILL\.md:5: README tracking tag/)
  fails(check({...files, 'skills/example/SKILL.md': skill('Link: https://x.com/?utm_campaign=readme-badges')}), /utm_campaign=readme-badges/)
})

test('teaching examples of UTM parameters in a skill pass', () => {
  passes(check({
    'README.md': readme(BADGE, SUBSCRIBE, FOOTER),
    'skills/analytics/SKILL.md': skill('Set `utm_medium` to the channel, e.g. `utm_source=newsletter&utm_medium=email&utm_campaign=launch`.'),
  }))
})
