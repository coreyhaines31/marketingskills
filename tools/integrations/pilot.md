# Pilot

Campaign reads and changes on 15 ad platforms through one MCP server and a CLI: Google, Meta, TikTok, LinkedIn, Microsoft, Amazon, Apple, Pinterest, Snapchat, Reddit, Spotify, Uber, OpenAI Ads, Display & Video 360 and Campaign Manager 360. Search Ads 360 is read only. The same connection covers Google Analytics 4, Search Console, Tag Manager and Merchant Center, so an agent can put spend next to traffic and check the tags behind a conversion count. Changes go live on the ad platform right away, with no draft or preview step.

Commands and parameters below were checked on 2026-12-28 against the `--help` output of `@braike/pilot` 0.1.0 and the [tool reference](https://pilot.braike.com/en/docs/regies).

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No public REST reference. Scripts use the CLI, or the MCP server with an access key |
| MCP | ✓ | Remote server at `https://app.pilot.braike.com/mcp` (Streamable HTTP). OAuth sign-in, or an access key as a Bearer token |
| CLI | ✓ | `@braike/pilot` on npm, Node.js 20 or later. `--json` for scripts |
| SDK | - | Use the CLI or the MCP server |

## Authentication

- **Workspaces**: a workspace holds the connected ad accounts. Each sign-in and each key belongs to one workspace, and calls only reach the accounts attached to it. An agency usually opens one workspace per client.
- **Connecting ad accounts**: a person signs in to each platform in the Pilot app, under **Connectors**, and picks the accounts to attach. An agent can't do this step.
- **MCP clients**: OAuth sign-in in the browser on first use, where the person picks the workspace. To lock a client to one workspace, use that workspace's own address, `https://app.pilot.braike.com/mcp/<workspace id>`, shown in its console.
- **Access key**: for clients and scripts that can't sign in. An admin creates it in the workspace console, under **For developers**. It starts with `ulys_` and is shown once. MCP clients send `Authorization: Bearer <key>`, and the CLI reads `PILOT_API_KEY`.
- **Read or write**: the plan decides. On the free plan the server only lists tools that read. On the paid Pilot MCP plan it also lists the tools that create, change, pause and delete. In a workspace on the full Pilot app, the sign-in screen offers Read, Edit or Admin instead.

## Setup

### MCP server

For clients that support remote servers:

```json
{
  "mcpServers": {
    "pilot": {
      "type": "http",
      "url": "https://app.pilot.braike.com/mcp"
    }
  }
}
```

For clients that only start local programs, the CLI relays the same server over stdio:

```json
{
  "mcpServers": {
    "pilot": {
      "command": "npx",
      "args": ["-y", "@braike/pilot", "mcp"]
    }
  }
}
```

`npx @braike/pilot setup --dry-run` finds the MCP clients on the computer and prints what it would add to each. Without `--dry-run`, it adds the entries and keeps a dated backup of each file it changes.

### CLI

```bash
npm install -g @braike/pilot
pilot login     # opens the browser, then keeps the sign-in on this computer
pilot status    # workspace, access level and expiry, never the token
pilot tools     # the tools this workspace can call, one per line
pilot doctor    # checks Node.js, network, sign-in and configured clients
```

For unattended runs, set `PILOT_API_KEY` instead of signing in. `pilot help <command>` prints a command's options.

## Common Agent Operations

The examples use the CLI. `pilot call` makes one MCP tool call with the same name and arguments. For example, `pilot call pilot_budget_pacing --arg days=14` is:

```json
{ "name": "pilot_budget_pacing", "arguments": { "days": 14 } }
```

### Check what is connected and how fresh it is

```bash
pilot call pilot_data_freshness
pilot call google_list_accounts
pilot call search --arg query="spring sale"   # campaign IDs by name, on every platform
pilot tools | grep '^pinterest_'
```

- `pilot_data_freshness` gives the date each platform's figures go up to. When they are old, it says whether the collection failed, the account stopped delivering, or the cause is unknown.
- `search` returns IDs such as `campaign:meta:123`. Pass one to `fetch` (`--arg id=campaign:meta:123`) for that campaign's recent results.
- Tool names start with the platform (see [Platform Coverage](#platform-coverage)). `pilot tools --json` adds each tool's parameters.

### Report across platforms

```bash
pilot call pilot_cross_platform_overview --arg days=30
```

- Returns impressions, clicks, conversions, spend and conversion value per platform and in total. CTR, CPC, CPA and ROAS are computed on the totals, not averaged.
- When accounts use different currencies, it returns no money total. Report each currency on its own instead of adding them up.
- The `pilot_` tools read figures collected every night. Platform tools such as `google_get_campaign_performance` query the platform live, so use those for today's spend.

### Find wasted spend and exclude a search term

```bash
# Campaigns that spent 100 or more with no conversion, or with a CPA over twice the account's median
pilot call pilot_diagnose_wasted_spend --arg days=30 --arg min_spend=100

# Google Ads: the searches behind one campaign, highest cost first
pilot call google_get_search_terms_report --arg customer_id=1234567890 \
  --arg campaign_id=111 --arg date_range=LAST_30_DAYS --arg limit=50

# After the user approves: add a negative keyword to that campaign (paid plan)
pilot call google_add_negative_keyword --arg customer_id=1234567890 --arg level=campaign \
  --arg campaign_id=111 --arg text="free" --arg match_type=PHRASE
```

Campaigns whose conversions were not collected come back in a separate list, with the reason. Don't report them as campaigns with zero conversions.

### Check budget pacing

```bash
pilot call pilot_budget_pacing --arg days=14
```

Compares each campaign's average daily spend with its daily budget. By default, a campaign that spends 90% or more counts as capped, and 50% or less as underused. To change these limits, pass `seuil_plafond` and `seuil_sous_utilisation` (French names) as shares, such as `0.8`. Campaigns on a lifetime budget are listed apart.

### Pull a report from Pinterest or Amazon

```bash
# Pinterest: daily spend, impressions and clicks of one campaign
pilot call pinterest_campaigns_analytics --json-args '{
  "ad_account_id": "<ad account id>", "campaign_ids": ["<campaign id>"],
  "start_date": "2026-12-01", "end_date": "2026-12-27",
  "columns": ["SPEND_IN_DOLLAR", "IMPRESSION_1", "CLICK_1"], "granularity": "DAY"
}'

# Amazon: reports are asynchronous, so create one, then fetch it with the ID it returns
pilot call amazon_ads_create_report --json-args '{
  "ad_product": "SPONSORED_PRODUCTS", "report_type_id": "spCampaigns",
  "start_date": "2026-12-01", "end_date": "2026-12-27",
  "columns": ["campaignName", "impressions", "clicks", "cost"]
}'
pilot call amazon_ads_get_report --arg report_id=<report id> --arg download=true
```

Metric names and date formats are each platform's own. The reference page of a platform lists the parameters of its tools.

### Compare spend with traffic and tags

```bash
# GA4: sessions by channel
pilot call google_analytics_run_report --json-args '{
  "dateRanges": [{"startDate": "28daysAgo", "endDate": "yesterday"}],
  "dimensions": ["sessionDefaultChannelGroup"], "metrics": ["sessions"]
}'

# Tag Manager: the published version of a container
pilot call google_tag_manager_get_live_version --arg accountId=<account id> --arg containerId=<container id>
```

### Change a campaign (paid plan)

```bash
# Google Ads: pause a campaign
pilot call google_update_campaign --arg customer_id=1234567890 --arg campaign_id=111 --arg status=PAUSED

# Meta: set a daily budget, in the currency's minor unit (5000 is 50.00)
pilot call meta_update_campaign --json-args '{"campaign_id": "222", "updates": {"daily_budget": 5000}}'
```

- The change is live as soon as the call succeeds. Pilot reads the object before and after, and logs both states in the workspace console.
- `meta_update_campaign` refuses to move a budget by more than 20% in one call, and returns the largest step it accepts.
- Deletions take one object per call. Setting an object to deleted or archived counts as a deletion.

## Platform Coverage

| Area | Tool prefixes |
|------|---------------|
| Ad platforms, read and change | `google_`, `meta_`, `tiktok_`, `linkedin_`, `bing_ads_` (Microsoft), `amazon_ads_`, `apple_ads_`, `pinterest_`, `snapchat_`, `reddit_ads_`, `spotify_ads_`, `uber_ads_`, `openai_ads_`, `dv360_`, `campaign_manager_360_` |
| Ad platforms, read only | `search_ads_360_` |
| Measurement and feeds | `google_analytics_`, `google_search_console_`, `google_tag_manager_`, `merchant_center_`, `google_business_` |
| SEO data, read only, with your own provider key | `semrush_`, `dataforseo_` |
| CRM and website | `salesforce_`, `sellsy_`, `wordpress_`, `magento_` (read only) |

Depth varies. Spotify, Uber and Campaign Manager 360 tools change status, budgets, bids or dates on existing campaigns but don't create new ones.

## Pricing

Free for one ad account, read only. The paid Pilot MCP plan is €29 per person per month excluding VAT, for all ad accounts, and adds changes. Both have a monthly call limit, shown in the workspace console, and allow 60 calls per minute (20 with an access key, by default). See [pricing](https://pilot.braike.com/en/pricing) and [limits](https://pilot.braike.com/en/docs/limites-et-forfaits).

## Tradeoffs

- There is no draft or preview. [AdKit](adkit.md) saves changes as drafts, and [AdPlug](adplug.md) shows a preview before each change.
- Each connected platform adds its own tools (68 that read for Google Ads alone), and they take room in the agent's context. Connect only the platforms the job needs, or call single tools from the CLI.
- Customer lists, lead form answers, billing, user access and OAuth tokens are never served. Use the platform's own API for those.
- Tool error messages are in French.
- A workspace has one user, on both plans.

Alternatives for the same jobs:

- One platform's own API: [Google Ads](google-ads.md), [Meta Ads](meta-ads.md), [LinkedIn Ads](linkedin-ads.md), [TikTok Ads](tiktok-ads.md).
- Several clients' Meta, TikTok and LinkedIn Ads: [Adeli](adeli.md).
- Reporting only: [Supermetrics](supermetrics.md), [Coupler](coupler.md).

## Notes for Agents

- Changes can spend money. Show the user the exact change and wait for a yes before you call a tool that writes.
- On the paid Pilot MCP plan, every agent that signs in gets the write and delete tools. If an agent only reports, block those tools or require approval for each call in the MCP client.
- Call `pilot_data_freshness` first. If a platform's figures are old, say so before you give a total.
- When a workspace has several accounts on a platform, name the account in every call. A read without one uses the first account by name, and a change without one is refused.
- A response over 100,000 characters is cut, with a notice at the start and the end. Shorten the period or add a filter, and don't add up a cut response.
- `Tool ... not found` usually means the platform isn't connected, or the tool writes and the workspace is on the free plan.
