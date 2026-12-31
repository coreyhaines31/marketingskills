const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('NexusBro is discoverable in the registry index and SEO table', () => {
  const tools = path.resolve(__dirname, '../../tools');
  const registry = readFileSync(path.join(tools, 'REGISTRY.md'), 'utf8');
  const row = registry.match(/^\| nexusbro \| SEO \| ✓ \| ✓ \| - \| - \| \[nexusbro\.md\]\(([^)]+)\) \|$/m);
  assert.ok(row, 'missing API and MCP listing for NexusBro');

  const seo = registry.split(/^### SEO$/m)[1].split(/^##+ /m)[0];
  assert.match(seo, /^\| .*nexusbro.* \|/im);
  const guide = readFileSync(path.join(tools, row[1]), 'utf8');
  assert.match(guide, /https:\/\/nexusbro\.com\/api\/agents\/mcp/);
});
