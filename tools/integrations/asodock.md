# ASODock

Public App Store and Google Play keyword search observations, with result order, source, timestamp and depth.

## Capabilities

| Surface | Support |
| --- | --- |
| REST API | Anonymous public keyword search, app rank checks and optional same-use comparison |
| MCP | Public read-only search and same-use rank comparison |

## Auth and setup

Public routes work without API keys or accounts. The unauthenticated Streamable HTTP MCP endpoint is https://asodock.com/mcp/public. Use the public scope for storefront audits.

- [OpenAPI](https://asodock.com/openapi.json)
- [Public rank API guide](https://asodock.com/developers/aso-rank-check-api)

## Compare specified app IDs within one search

POST https://asodock.com/api/v1/public/keyword with the store (ios or android), two-letter country, and exact phrase. Include resultLimit=30 to return up to 30 observed rows. Match the app IDs locally against the result.

```bash
curl --fail-with-body -sS https://asodock.com/api/v1/public/keyword \
  -H 'Content-Type: application/json' \
  --data '{"store":"android","country":"US","keyword":"expense tracker","resultLimit":30}'
```

The public MCP tool search_public_keyword_ranks supports the same search with an uppercase country code and returns the first five rows. Use the REST call with resultLimit when the comparison needs rows beyond that preview.

Verify store, country and keyword. Match the package names from the Play URLs, or the numeric IDs from Apple URLs, to the IDs in leaders. For example, use com.realbyteapps.moneymanagerfree and com.raha.app.mymoney.free for the two expense tracker listings.

Read leader.rank for each matched ID. Include source, checkedAt, observedDepth and searchUrl. An unmatched app in a response with gaps or truncation is absent from the returned rows. Use the outside-depth status when the returned rows cover the checked organic results. A retry hint or upstream failure leaves rank unavailable.

## Check an app with an unnamed competitor

Use the public MCP compare_public_keyword_ranks tool or send a single-item keywords array and includeProductFit=true to POST https://asodock.com/api/v1/public/ranks. Read productComparison.status and use a competitor only when status is matched. Use the keyword search endpoint above when the user specifies the exact competitor apps.
