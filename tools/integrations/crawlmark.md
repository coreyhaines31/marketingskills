# Crawlmark Release Crawl Check

Compare saved Google URL Inspection results with one production release and identify which rows need another check.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | Reads local files |
| MCP | - | No server |
| CLI | ✓ | Standalone Node.js 22+ script, no package dependencies |
| SDK | - | CLI prints JSON |

## Authentication

None for the comparison. Use [Google Search Console](google-search-console.md) separately if you need to collect inspections. Only inspect a property you have permission to access. Keep the raw responses and the page list private.

## Setup

Review and save the [standalone script](https://github.com/ariel-hi/release-crawl-check/blob/69c55bc08b3df76a291b4e34c08c807ac5dcccfc/skills/release-crawl-check/scripts/check.cjs) as `check.cjs` in a private working directory. From there, run the fictional example.

```sh
node check.cjs --demo
```

Row 1 is indexed but its crawl predates the release. Row 2 is the only one crawled since release and is outside the index. Row 3 has no crawl date.

## Common agent operations

### Check a saved inspection

For a single page, compare **Last crawl** in Search Console with the deployment log. Use the CLI for a repeatable comparison across saved results.

1. Find when the changed pages went live. Use the production timestamp with a time zone. Run separate checks for pages released at different times.
2. Use inspections collected after that release. Save one raw response or a JSON array of responses in `checks.json`. Keep each URL once, up to 200 pages. If you only have URLs, [collect the inspections first](#collect-inspections-for-two-pages).
3. Replace the sample timestamp with the actual release time.

```sh
node check.cjs 2026-10-06T12:00:00Z checks.json
```

To test the cutoff, try this fictional `checks.json`.

```json
[
  {"inspectionResult":{"indexStatusResult":{"verdict":"PASS","lastCrawlTime":"2026-10-06T11:59:59Z"}}},
  {"inspectionResult":{"indexStatusResult":{"verdict":"PASS","lastCrawlTime":"2026-10-06T12:00:00Z"}}}
]
```

Both pages have an indexed result. Only the second counts toward `sinceRelease.indexed` because the cutoff is inclusive. A timestamp alone cannot establish which version Google saw.

### Collect inspections for two pages

Use the [Search Console CLI](../clis/google-search-console.js) with `GSC_ACCESS_TOKEN` in the environment. Save this as `collect.cjs` in a private folder outside version control. Replace the property and page URLs. Each page uses one Google inspection request.

```js
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const site = 'https://example.com/'
const pages = ['https://example.com/guide', 'https://example.com/pricing']
if (!process.argv[2] || !process.env.GSC_ACCESS_TOKEN) throw Error('Provide the CLI path and set GSC_ACCESS_TOKEN')
if (fs.existsSync('checks.json')) throw Error('Use a fresh directory for each batch')

const checks = pages.map((inspectionUrl, i) => {
  const result = spawnSync(process.execPath, [process.argv[2], 'inspect', 'url',
    '--site-url', site, '--url', inspectionUrl], { encoding: 'utf8' })
  const failure = Error('Check the inspection for row ' + (i + 1))
  if (result.status !== 0) throw failure
  let data
  try { data = JSON.parse(result.stdout) } catch { throw failure }
  const status = !data?.error && data?.inspectionResult?.indexStatusResult
  if (!status || typeof status !== 'object' || Array.isArray(status) || !Object.keys(status).length) {
    throw failure
  }
  return { inspectionUrl, inspectionResult: { indexStatusResult: status } }
})
fs.writeFileSync('checks.json', JSON.stringify(checks), { flag: 'wx', mode: 0o600 })
```

```sh
node collect.cjs /path/to/marketingskills/tools/clis/google-search-console.js
```

The script saves both results in page order only after both requests succeed. Remove the token from the environment before running the local comparison above.

### Check a list without URLs

Use a headerless UTF-8 file with one row per page. Enter the last crawl timestamp with an offset or `-` for a missing time. Optionally append a tab and `Yes`, `No` or `Unknown` for indexed status. Remove duplicate pages before dropping the URLs. Keep the original row order for follow-up.

```sh
node check.cjs 2026-10-06T12:00:00Z checks.tsv
```

### Prepare a release update

- Report `sinceRelease.total` and how many of those were indexed. Separate `beforeRelease.total` and `missingTime.total`. A missing date leaves timing unresolved.
- Use the one-based row numbers in `review` to find older visits, missing dates and recent visits with missing or negative verdicts. Check the saved reason before suggesting a fix.
- On a nonzero exit, keep the previous report and resolve the input error. An incomplete check cannot establish a loss of indexed status.

## Documentation

- [CLI usage and file formats](https://github.com/ariel-hi/release-crawl-check#run-from-a-project-folder)
- [Google URL Inspection response fields](https://developers.google.com/webmaster-tools/v1/urlInspection.index/UrlInspectionResult)
