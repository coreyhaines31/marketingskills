# AdOps

Hosted MCP server for Google Ads. An agent can compare Google Ads conversion actions with linked GA4 properties, Google Tag Manager containers and tag delivery evidence in one read-only audit, read live account performance, and save changes as proposals for a person to review. Google Ads is the only ad platform.

Facts below were checked against the server's `tools/list` and live read-only calls on 2026-12-29.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | `POST https://adops.optell.com/api/v1/tools/{tool}` with the same tools and arguments as MCP |
| MCP | ✓ | Streamable HTTP at `https://adops.optell.com/api/mcp` |
| CLI | - | Use an MCP client or plain HTTP |
| SDK | - | Plain HTTP |

## Authentication

- **OAuth**: MCP clients that support it sign in through the browser. The user picks one AdOps client workspace; the connection stays limited to it.
- **Token**: `Authorization: Bearer $ADOPS_TOKEN`. An owner or manager creates it in AdOps under Settings, Access and protections, MCP access.
- **Scopes**: `google-ads:read` for reports. `ga4:read` and `gtm:read` are separate, optional scopes, and the tracking audit needs both. `google-ads:propose` is needed to save proposals.

The Google Ads account must be linked to that workspace first. For the full tracking audit, also connect GA4 and GTM in AdOps and bind the property and container.

## Setup

```bash
# Claude Code, then run /mcp to sign in
claude mcp add --transport http adops https://adops.optell.com/api/mcp
```

```toml
# Codex (~/.codex/config.toml)
[mcp_servers.adops]
url = "https://adops.optell.com/api/mcp"
bearer_token_env_var = "ADOPS_TOKEN"
```

Call `google_list_accounts` with `{}` and confirm which customer to use. Copy IDs and resource names from responses; don't build them.

## Common operations

### Check whether conversions can be trusted

**1. Compare conversions with clicks.** Call `google_get_live_performance`. It reads Google Ads directly.

```json
{ "customerId": "1234567890", "level": "account", "days": 30 }
```

`totals` has cost, clicks, conversions and conversion value; `trend` has one row per day. More conversions than clicks usually means small actions, such as page views, are being counted. A null value is unknown, not zero.

**2. Find the action behind the number.** Call `google_get_conversion_health` with `{ "days": 30 }`. Compare `category`, `primaryForGoal`, `includeInConversionsMetric`, `primaryConversions` and `daysObserved` for each action. A `PAGE_VIEW` action with a high `primaryConversions` value is a common cause of inflated totals.

This tool reads data synced into AdOps. Call `google_get_sync_status` and report how old it is.

**3. Compare Ads, GA4 and GTM.** Call `google_audit_conversion_tracking`.

```json
{ "customerId": "1234567890", "maxEvidenceAgeHours": 72 }
```

Each entry in `accounts[].findings` has a `check`, a `status` and often a `recommendation`:

| Check | What it compares |
|-------|------------------|
| `google_ads_conversion_actions` | Enabled and primary conversion actions |
| `ga4_property_binding` | GA4 properties bound to the Ads customer |
| `ga4_to_ads_event_mapping` | GA4 events mapped to Ads conversion actions |
| `ga4_google_ads_native_link` | The native GA4 to Google Ads link |
| `gtm_inventory` | Tags in the bound GTM container |
| `ga4_delivery_evidence`, `google_tag_delivery_evidence`, `gtm_delivery_evidence` | Recent evidence that events were delivered |

Status is `observed`, `healthy`, `warning`, `broken` or `unknown`. Missing sources and evidence older than `maxEvidenceAgeHours` stay `unknown`. Don't report `unknown` as healthy or broken. A tag in the GTM inventory is not proof that it fired.

The audit doesn't publish tags or change conversion settings.

### Save a change for review

Proposal tools save a pending item in AdOps:

```json
{
  "keywordResource": "customers/1234567890/adGroupCriteria/111~222",
  "status": "PAUSED",
  "rationale": "80.00 USD spent, 60 clicks and 0 conversions, Nov 29 to Dec 28. The search does not match the product."
}
```

`google_propose_keyword_status` returns `status: "pending_approval"` and a `reviewUrl` path. Prefix the path with `https://adops.optell.com`. Report the change as pending until `google_get_approval` shows it was executed. Workspaces that turn on autonomous mode can apply some changes without a review, so check the approval mode first.

### Use plain HTTP

```bash
curl -s https://adops.optell.com/api/v1/tools/google_get_live_performance \
  -H "Authorization: Bearer $ADOPS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"customerId":"1234567890","level":"account","days":30}'
```

The response is `{ "ok": true, "tool": "...", "result": { ... } }`.

## Limits

- Without a bound GA4 property and GTM container, the audit covers only Google Ads conversion actions; the other checks return `unknown`.
- Campaign, ad group, keyword and ad reports return the 60 rows with the highest cost.
- `google_get_conversion_health` returns the first 100 conversion actions by name. In accounts with more, a missing action is not proof that it has no conversions.
- Each proposal call counts toward the workspace's monthly Agent runs.

## Docs

- [Quickstart](https://adops.optell.com/docs/quickstart)
- [MCP server metadata](https://adops.optell.com/.well-known/oauth-protected-resource)
