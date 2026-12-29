# AdSteward

Check which converting Google Ads searches a proposed negative keyword would have blocked in a specific ad group, campaign or shared list.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | The examples use MCP |
| MCP | ✓ | Streamable HTTP at `https://adsteward.optell.com/mcp` |
| CLI | - | Use an MCP client |
| SDK | - | Use an MCP client |

## Authentication

Connect Google Ads in [Connections](https://adsteward.optell.com/connections). Sign in to the MCP server with OAuth using the same AdSteward account. The examples below only read data.

## Setup

In Claude Code, register the server and run `/mcp` to finish sign-in in the browser.

```bash
claude mcp add --transport http adsteward https://adsteward.optell.com/mcp
```

Call `get_connection_status` with `{}`. Confirm which Google Ads customer to review. Replace the example IDs below with the customer ID (digits only) and an ad group ID from that customer. Keep both as strings.

## Common operations

### Find candidates

Call `get_google_search_terms` for Search campaigns. This returns searches that spent money and recorded zero conversions in the selected window.

```json
{
  "ad_account_id": "1234567890",
  "date_preset": "last_30d",
  "wasted_only": true,
  "limit": 100,
  "offset": 0
}
```

For each page, use the returned `next_offset` as `offset` when present. Keep the search term, ad group ID, campaign ID, status and spend together. Skip terms already excluded. Allow for conversion lag before shortlisting candidates.

### Compare negative match types

Suppose the query `tent` made the shortlist. Call `check_google_negative_keywords` for that ad group.

```json
{
  "ad_account_id": "1234567890",
  "ad_group_id": "123456789",
  "keywords": ["tent"],
  "lookback_days": 90,
  "match_type": "EXACT"
}
```

Repeat with `PHRASE` and `BROAD` using the same scope and dates. For a campaign exclusion, replace `ad_group_id` with `campaign_ids` (an array of strings). For a shared list, use `list_id` alone to check its attached campaigns. Omitting all three checks the whole account.

- Read `coverage.since`, `coverage.until`, `coverage.complete` and `coverage.notes`. Flag partial coverage for manual review. Google can withhold low-volume searches even when the scan completes.
- For each result, report `blocked_converting_term_count`, `conversions_at_risk` and `conversion_value_at_risk`. Show examples from `blocked_converting_terms` (up to 25 rows). Use the returned totals for larger sets.
- Inspect `conflicts_with_keywords` and `blocks_brand_terms`. When present, review `exact_negatives_instead` individually against the same scope.

For example, an exact negative for `tent` leaves `backpacking tent` eligible. A phrase negative would block both. If the longer query converted, show its history before recommending an exclusion. The three match types overlap, so keep their totals separate. Historical conversion value measures past activity. Future revenue depends on what traffic replaces it.

## Documentation

[Quickstart](https://adsteward.optell.com/docs/quickstart) · [MCP clients](https://adsteward.optell.com/docs/ai-clients) · [Google Ads tools](https://adsteward.optell.com/docs/platforms/google)
