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
2. Use inspections collected after that release. Save one raw response or a JSON array of responses in `checks.json`. The [Search Console CLI](../clis/google-search-console.js) emits this response shape for `inspect url`. Keep each URL once. Resolve API errors before combining responses.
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
