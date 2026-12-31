# ASODock

Public App Store and Google Play keyword search observations, with result order, source, timestamp and depth.

## Capabilities

| Integration | Available | Notes |
| --- | --- | --- |
| API | ✓ | Public keyword search and app rank checks over HTTPS |
| MCP | ✓ | Read-only public endpoint for app links and exact queries |
| CLI | ✓ | [Node.js CLI](https://github.com/ichbinhyeok/asodock-cli) for saving and comparing observations |
| SDK | - | Use HTTP or an MCP client |

## Authentication

No account or API key is required for these public reads. Send only approved public listing URLs, market codes and search phrases. Keep draft copy, hidden keyword fields and account data local.

- [OpenAPI](https://asodock.com/openapi.json)
- [Public rank API guide](https://asodock.com/developers/aso-rank-check-api)

## MCP setup

Use the [public Streamable HTTP endpoint](https://asodock.com/aso-mcp). For example, in a client that reads `mcpServers`:

```json
{
  "mcpServers": {
    "asodock": { "url": "https://asodock.com/mcp/public" }
  }
}
```

## Start with a public listing

If the user has no phrase in mind and approves checking a suggestion, call `compare_public_keyword_ranks` with a public `appUrl`. For example:

```json
{"appUrl":"https://play.google.com/store/apps/details?id=org.isoron.uhabits","country":"US"}
```

The market defaults to the URL's storefront or the US. The first listing-derived phrase is checked. Treat any other suggestion as unmeasured. If the response says `needs-keyword`, ask for a phrase. For a specific edit, supply the approved exact `keyword` instead.

## Fill a missing position in an existing report

Use one exact public listing link, storefront country and query. The [Brazil Google Play audit example](https://asodock.com/guides/aso-audit-keyword-rank-evidence) shows why to match the target on package ID. The report preserves its original score and adds a dated source, observation depth and position.

## Compare specified app IDs within one search

POST https://asodock.com/api/v1/public/keyword with the store (ios or android), two-letter country, and exact phrase. Include resultLimit=30 to return up to 30 observed rows. Match the app IDs locally against the result.

```bash
curl --fail-with-body -sS https://asodock.com/api/v1/public/keyword \
  -H 'Content-Type: application/json' \
  --data '{"store":"android","country":"US","keyword":"expense tracker","resultLimit":30}'
```

The same JSON works as arguments to `search_public_keyword_ranks` over MCP. Set `resultLimit` explicitly when matching IDs beyond the default five rows. Both interfaces can return up to 30 rows. A larger limit does not increase the storefront depth.

Verify store, country and keyword. Match the package names from the Play URLs, or the numeric IDs from Apple URLs, to the IDs in leaders. For example, use com.realbyteapps.moneymanagerfree and com.raha.app.mymoney.free for the two expense tracker listings.

Read each matched entry's `rank`. Report `source`, `checkedAt`, `observedDepth` and `searchUrl` when available. If rows are truncated or have gaps, a missing ID is absent only from those rows. Report an app outside the observed depth only when all checked organic rows are present.

## Check an app with an unnamed competitor

For a known phrase, use `compare_public_keyword_ranks` or POST the app URL, country, a single-item `keywords` array and `includeProductFit: true` to `https://asodock.com/api/v1/public/ranks`. Read `observations[0].productComparison`. Treat a rival as serving the same need only when the status is `matched` and the excerpts from both listings support that use case.

## Interpret incomplete observations

- Report cached and retained results at the original observation time. A retained web result cannot confirm the current position.
- Check the response body even on HTTP 200. For `deferred`, leave the current rank unknown. If the user wants a retry, keep the same scope and wait until `resume.notBefore` when provided.
- Keep iTunes Search separate from App Store web. A single search cannot establish search volume or a change in rank.
