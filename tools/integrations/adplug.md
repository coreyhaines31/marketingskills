# AdPlug

> **◆ Verified Partner integration.** AdPlug sponsors Marketing Skills. This integration
> is disclosed and vetted for fit; it does **not** change what any skill recommends. It's
> listed alongside the neutral options for the same job — use it when it's the right fit,
> not because it's a partner. See [Verified Partners](../REGISTRY.md#verified-partners).

A hosted MCP server that connects Google Ads, Meta Ads (Facebook and Instagram), LinkedIn Ads, Microsoft Ads (Bing Ads), Reddit Ads and Google Merchant Center to MCP clients such as Claude, ChatGPT, Claude Code and Codex. An AI agent can pull reports across unlimited ad accounts, research competitors' ads and make the changes the user approves, with a preview before each change. New campaigns start paused by default (always paused on Meta Ads, drafts on LinkedIn Ads).

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No public REST API. Every operation runs over MCP |
| MCP | ✓ | Remote server at `https://api.adplug.app/mcp` (53 tools, every connected ad platform), plus one URL per platform. OAuth sign-in. Reports, and changes through preview and execute tools |
| CLI | - | Nothing to install. Claude Code, Codex, VS Code and Hermes Agent add the server from their own command line ([Setup](#claude-code-codex-vs-code-and-hermes-agent)) |
| SDK | - | No SDK needed. Connect from any MCP client that supports remote servers |

## When It Fits

Use AdPlug when an in-house marketer, PPC consultant or agency wants an agent working on live ad accounts, making changes as well as reports, with the user approving each change.

- **Several platforms or clients.** `https://api.adplug.app/mcp` reaches Google Ads, Meta Ads, LinkedIn Ads, Microsoft Ads and Reddit Ads in one chat. Every plan covers unlimited ad accounts, including every client account under a Google Ads manager account (MCC) or a Microsoft Ads manager account. Google Merchant Center connects on its own URL, for the Shopping and Performance Max feeds behind Google Ads.
- **Changes, not only reports.** An agent can make changes on Google Ads, Google Merchant Center, Meta Ads, LinkedIn Ads, Microsoft Ads and Reddit Ads, and [Tools by Platform](#tools-by-platform) lists what it can change on each. Batches take up to 500 products in Merchant Center, 200 new items on Meta Ads and 100 changes on Microsoft Ads.
- **Guardrails.** A preview before each change, new campaigns paused by default (always paused on Meta Ads, drafts on LinkedIn Ads), View only per teammate on Max and Agency, and a log of every call that reads or changes an account. See [Guardrails](#guardrails).
- **No developer apps.** Each platform connects with its own sign-in on AdPlug's Connections page. There's no Google Cloud project, LinkedIn Marketing API app, Microsoft Entra app or Meta developer app to set up.
- **Claude, ChatGPT or a coding agent.** Listed in [Claude's connector directory](https://claude.ai/directory/connectors/adplug) and [ChatGPT's plugin directory](https://chatgpt.com/plugins/plugin_asdk_app_6a57d43e98c881919c69955b71824f6b), and works in Claude Code, Codex, VS Code and other MCP clients.

## Server URLs

Every server includes `adplug_get_status`, which reports the connected platforms, the plan and write access. Tool names are the same on every URL.

| Connector | URL | Tools |
|-----------|-----|:-----:|
| All ad platforms: Google Ads, Meta Ads, LinkedIn Ads, Microsoft Ads, Reddit Ads | `https://api.adplug.app/mcp` | 53 |
| Google Ads | `https://api.adplug.app/mcp/google-ads` | 17 |
| Meta Ads (Facebook and Instagram) | `https://api.adplug.app/mcp/meta-ads` | 10 |
| LinkedIn Ads | `https://api.adplug.app/mcp/linkedin-ads` | 10 |
| Microsoft Ads (Bing Ads) | `https://api.adplug.app/mcp/microsoft-ads` | 11 |
| Reddit Ads | `https://api.adplug.app/mcp/reddit-ads` | 9 |
| Google Merchant Center | `https://api.adplug.app/mcp/google-merchant-center` | 13 |

Merchant Center isn't part of `/mcp`, so add its URL as a second connector. The same account also connects Google Search Console (`/mcp/google-search-console`, 8 tools), Google Analytics (`/mcp/google-analytics`, 10 tools) and HubSpot (`/mcp/hubspot`, 9 tools), each on its own URL.

Every ad platform has tools for the same jobs. In this table, `*` stands for an ad platform's prefix (`google_ads`, `meta_ads`, `linkedin_ads`, `microsoft_ads` or `reddit_ads`):

| Tool | What it does |
|------|--------------|
| `adplug_get_status` | Run first: connected platforms, plan and write access |
| `*_list_accounts` | The ad accounts the user's logins reach, including client accounts under Google Ads and Microsoft Ads manager accounts |
| `*_performance` | Reports with breakdowns. Google Ads has `google_ads_account_performance`, `google_ads_campaign_performance`, `google_ads_daily_trends` and `google_ads_conversion_performance` instead |
| `*_list`, `*_get` | Campaigns, ad groups or ad sets, ads and their settings (Google Ads uses `google_ads_query` instead) |
| `*_preview_mutation`, `*_execute_mutation` | Preview a change without making it, then make it after the user approves |

Google Merchant Center has its own `*_list_accounts`, `*_performance`, `*_preview_mutation` and `*_execute_mutation` tools, with `google_merchant_center` as the prefix. Each platform's other tools, such as search terms, targeting, ad library search, delivery checks and bulk files, are listed under [Tools by Platform](#tools-by-platform).

For example, pausing a Google Ads campaign takes two calls, the preview and then the execute with the preview's `preview_id`:

```json
{ "name": "google_ads_preview_mutation", "arguments": { "customer_id": "1234567890", "operation": "pause_campaign", "resource_id": "<campaign id>" } }
```

After the user approves the preview:

```json
{ "name": "google_ads_execute_mutation", "arguments": { "customer_id": "1234567890", "preview_id": "<preview_id from the preview>" } }
```

## Authentication

- **Type**: OAuth sign-in in the browser. No API key.
- **Ad platforms**: a person connects each one at https://adplug.app/dashboard/connections with that platform's own sign-in (Google, Meta, LinkedIn, Microsoft or Reddit).
- **Not connected yet**: `adplug_get_status` returns the Connections page link. An agent can't complete a platform's sign-in, so it hands the user that link.
- **Clients without OAuth**: a personal server URL from the dashboard. It works like a password, so keep it in a secret manager, never in the repo.
- **Storage**: platform tokens are encrypted at rest, and traffic uses TLS.

## Setup

1. The user creates an AdPlug account at https://adplug.app and connects the ad platforms.
2. Add AdPlug to the client (below) and sign in to AdPlug when the client asks.
3. Run `adplug_get_status` to confirm which platforms are connected.

### Connect Google Ads and other ad platforms to Claude or ChatGPT

- **Claude**: add [AdPlug from Claude's connector directory](https://claude.ai/directory/connectors/adplug). It connects `https://api.adplug.app/mcp`, every ad platform in one connector.
- **ChatGPT**: add [AdPlug from ChatGPT's plugin directory](https://chatgpt.com/plugins/plugin_asdk_app_6a57d43e98c881919c69955b71824f6b), which also connects `https://api.adplug.app/mcp`. ChatGPT lists single-platform versions too: [Google Ads AdPlug](https://chatgpt.com/plugins/plugin_asdk_app_6af4f856d8bc8191a9a0ec5e853baf14), [LinkedIn Ads AdPlug](https://chatgpt.com/plugins/plugin_asdk_app_6af41329a1cc81918850217f7a9368b9) and [Meta Ads AdPlug](https://chatgpt.com/plugins/plugin_asdk_app_6af4d71869b48191bc4b9ce760440138).

### Custom connectors in Claude and ChatGPT

Use these for one platform's URL, for example `https://api.adplug.app/mcp/google-ads` to connect Google Ads alone. Google Merchant Center isn't part of `/mcp`, so add its URL this way too.

- **Claude (claude.ai, Desktop)**: add a custom connector named `AdPlug` with the server URL, keep the sign-in settings Claude detects, click Add, then Connect, sign in with the AdPlug email and Approve. Claude's Free plan allows one custom connector. On Team and Enterprise, an Owner adds it in Organization settings → Connectors first.
- **ChatGPT** (paid plans): Plugins → Add → Add custom MCP server. Paste the name and Server URL, keep OAuth, create it as a plugin, then Connect, sign in and Approve.

### Claude Code, Codex, VS Code and Hermes Agent

```bash
# Claude Code, then run /mcp in Claude Code to sign in
claude mcp add --transport http --scope user adplug https://api.adplug.app/mcp
claude mcp add --transport http --scope user adplug-google-ads https://api.adplug.app/mcp/google-ads

# Codex: quit and reopen Codex between the two commands
codex mcp add adplug --url https://api.adplug.app/mcp
codex mcp login adplug

# VS Code (GitHub Copilot)
code --add-mcp '{"name":"adplug","url":"https://api.adplug.app/mcp"}'

# Hermes Agent
hermes mcp add adplug --url https://api.adplug.app/mcp --auth oauth
```

Claude Code and Codex refuse server names with spaces.

- **Cursor, Windsurf, Antigravity and others**: add a server in MCP settings with the name `adplug` and the URL, then authenticate.

## Common Agent Operations

Each job starts after `adplug_get_status`.

### Turn Google Ads search terms into negative keywords

Search terms that spend without converting pile up between reviews.

1. `google_ads_list_accounts` (manager accounts included, login customer ID detected for client accounts).
2. `google_ads_search_terms` for the period, and `google_ads_campaign_performance` for the same window's campaign clicks.
3. Before calling spend wasted, run the checks in the ads skill's [reading-google-ads-data.md](../../skills/ads/references/reading-google-ads-data.md): search terms are a sample, so compare disclosed search-term clicks with total campaign clicks. Zero conversions on a few clicks proves nothing. Work out the break-even CVR (CPC ÷ target CPA) a term needs to be worth keeping.
4. `google_ads_shared_set_criteria`, so negatives already on shared lists aren't suggested again.
5. `google_ads_preview_add_negatives` with the terms, match types and target (a campaign, an ad group or a shared list).
6. After the user says yes, `google_ads_execute_add_negatives` with the returned `preview_id`, which adds exactly what was previewed.

Steps 5 and 6 as tool calls, adding phrase match negatives to a shared list:

```json
{ "name": "google_ads_preview_add_negatives", "arguments": { "customer_id": "1234567890", "keywords": ["free", "jobs", "salary"], "match_type": "PHRASE", "target_type": "shared_set", "target_id": "<shared set id>" } }
```

After the user approves the preview:

```json
{ "name": "google_ads_execute_add_negatives", "arguments": { "customer_id": "1234567890", "preview_id": "<preview_id from the preview>" } }
```

`match_type` defaults to `EXACT` (also `PHRASE` or `BROAD`), and a keyword passed as `{"text": "jobs", "match_type": "EXACT"}` uses its own match type. `target_type` defaults to `campaign` (also `ad_group` or `shared_set`), and `login_customer_id` is detected when left out. Running the same `preview_id` twice adds the negatives once.

```
> "Find Google Ads search terms from last month that spend without converting and suggest negatives. Don't add them yet."
```

### LinkedIn Ads cost per lead by job title, seniority and company

LinkedIn Ads clicks are expensive, so the question is which job titles, seniorities and companies turn into leads and which spend without them.

1. `linkedin_ads_list_accounts`.
2. `linkedin_ads_performance` with `report_type="demographics"` and `demographic_type="MEMBER_JOB_TITLE"`, then `MEMBER_SENIORITY`, then `MEMBER_COMPANY`. Rows carry spend, clicks, conversions, cost per conversion, Lead Gen Form leads and cost per lead. LinkedIn leaves out segments with fewer than 3 events, so rows can add up to less than the ad set totals, and its demographic figures are approximate and arrive late (see [linkedin-ads.md](linkedin-ads.md)).
3. For a targeting change, `linkedin_ads_targeting_lookup` with `action="audience_count"` for the audience size, then `linkedin_ads_preview_mutation` and, after the user says yes, `linkedin_ads_execute_mutation`.

```
> "LinkedIn Ads cost per lead by job title, seniority and company, last quarter. Flag who's spending without leads and what you'd exclude."
```

### One weekly check across Google Ads, Microsoft Ads, LinkedIn Ads and Meta Ads

Four platforms usually mean four logins every Monday. On `https://api.adplug.app/mcp`, one prompt covers them.

1. `adplug_get_status` for the connected platforms.
2. **Google Ads**: `google_ads_account_performance` with no account IDs (every account in one call, manager accounts skipped), then `google_ads_campaign_performance` with `level="serving"` for campaigns that aren't serving.
3. **Microsoft Ads**: `microsoft_ads_list_accounts`, then `microsoft_ads_performance` with `report_type="campaign"` and `compare_previous_period=true`.
4. **LinkedIn Ads**: `linkedin_ads_list_accounts`, then `linkedin_ads_performance` with `report_type="campaign_group"` (what LinkedIn's interface calls campaigns).
5. **Meta Ads**: `meta_ads_list_accounts`, then `meta_ads_performance` with `report_type="campaign"`, once for each week (`start_date` and `end_date`). A campaign in the earlier week but missing from the later one stopped spending.
6. **Disapprovals and delivery**: `google_ads_query` on ad policy status, `linkedin_ads_list` for creatives and their review status, `microsoft_ads_list` with `entity_type="ads"` (editorial status, one ad group at a time), and `meta_ads_diagnose`.

Step 2's first call, run on a Monday, compares last week with the week before for every Google Ads account:

```json
{ "name": "google_ads_account_performance", "arguments": { "date_range": "LAST_7_DAYS", "compare": true } }
```

To check one client only, pass that client's account IDs in `account_ids`.

```
> "Every Monday morning, check Google Ads, Microsoft Ads, LinkedIn Ads and Meta Ads platform by platform: last week against the week before for spend, clicks, conversions and cost per conversion, plus anything that stopped spending, stopped converting or got disapproved. Report them side by side and flag what needs me."
```

Report platforms side by side, each with its attribution window, never summing conversions across different windows or definitions ([audit-guardrails.md](../../skills/ads/references/audit-guardrails.md)). One week against one week isn't a trend ([operating-check.md](../../skills/ads/references/operating-check.md)). To run it every Monday, use an AI client that can schedule tasks.

## Tools by Platform

### Google Ads (`/mcp/google-ads`, 17 tools)

- **Reads**: every account's spend in one call, with the MCC hierarchy and the login customer ID detected for client accounts. Campaign, ad group, ad and keyword (with first page and first position CPC) reports, split by day, week, month, quarter, day of week, device or network (and by hour for campaigns and ad groups), plus location, bidding strategy, product and product group reports. Why a campaign isn't serving, with Google's own reasons. Conversions by action, search terms (200 rows a page sorted by cost, Performance Max search terms included, Dynamic Search Ads search terms on request), shared negative lists, keyword ideas with search history and forecasts, Google's Recommendations, and custom GAQL queries with field docs.
- **Changes** through `google_ads_preview_mutation` and `google_ads_execute_mutation` (`operation="help"` lists them): campaigns, ad groups, ads, keywords, budgets and bidding, assets and asset groups, audiences and remarketing lists, conversions and conversion uploads, experiments, labels and targeting. Google's Recommendations can be applied or dismissed. `operation="batch"` applies up to 100 steps in one preview and execute pair, and a later step can use an earlier step's result (`"$0.asset_id"`). `validate=true` on a preview has Google check the change in its own test mode without changing anything. Negatives at campaign or ad group level, or in shared lists, go through `google_ads_preview_add_negatives` and `google_ads_execute_add_negatives`.
- **Default**: new campaigns start paused unless the user asks for them live.
- **Several Google logins**: Pro connects up to 3 Google logins and Max and Agency up to 5, for client accounts that sit under different logins. For each ad account, AdPlug uses the first connected login that can open it.
- **Main tools**: `google_ads_list_accounts`, `google_ads_account_performance`, `google_ads_campaign_performance`, `google_ads_daily_trends`, `google_ads_conversion_performance`, `google_ads_search_terms`, `google_ads_shared_set_criteria`, `google_ads_keyword_ideas`, `google_ads_recommendations`, `google_ads_query`, `google_ads_gaql_doc`, `google_ads_reporting_view_doc`, `google_ads_preview_mutation`, `google_ads_execute_mutation`, `google_ads_preview_add_negatives`, `google_ads_execute_add_negatives`.

### Google Merchant Center (`/mcp/google-merchant-center`, 13 tools)

- **Reads**: the product feeds that Google Ads Shopping and Performance Max campaigns run on. Product counts by status, disapproval issues ranked by products affected with Google's fix, a 90-day daily status record, landing page price and availability checks, catalogue audits, Shopping ads and free listing performance, price competitiveness and best sellers, and Google Ads link status.
- **Changes**: `google_merchant_center_preview_mutation` and `google_merchant_center_execute_mutation` for products, custom labels, data sources, promotions, local and regional inventory, shipping and return policies, and account links. Up to 500 products per batch. Each product in a bulk change counts as one AI edit (one per product and region for regional inventory). A preview applies once and expires after 15 minutes.
- **Main tools**: `google_merchant_center_list_accounts`, `google_merchant_center_health`, `google_merchant_center_issues`, `google_merchant_center_products`, `google_merchant_center_performance`, `google_merchant_center_insights`, `google_merchant_center_data_sources`, `google_merchant_center_audit`, `google_merchant_center_settings`, `google_merchant_center_query`, `google_merchant_center_preview_mutation`, `google_merchant_center_execute_mutation`.

### Meta Ads (`/mcp/meta-ads`, 10 tools)

- **Reads**: ad accounts with their Facebook Pages and linked Instagram accounts. 10 report types (account, campaign, ad set, ad, daily by campaign, daily for the account, age and gender, placement, device, country) with conversions and purchase ROAS. Each ad set's conversions follow its own attribution setting, and `attribution_windows` splits them by window. A delivery check for ads that aren't running (the ad account's status and spend cap, each ad's effective status, Meta's review issues), targeting search with audience size, Meta Ad Library search across every ad running now in any country, ad previews and Meta's activity log.
- **Changes** through `meta_ads_preview_mutation` and `meta_ads_execute_mutation`: campaigns, ad sets, ads and creatives, budgets, bids and placements, custom, website, engagement and lookalike audiences, customer lists (hashed before they reach Meta), custom conversions, Conversions API events, catalogues, product feeds and product sets, lead forms, automated rules, Meta's recommendations and A/B tests. Up to 200 new campaigns, ad sets, creatives or ads in one batch, and up to 50 edits in one previewed batch.
- **Default**: campaigns, ad sets and ads always start paused, duplicates included, and automated rules start switched off. For most changes that create or edit a campaign, ad set or ad, or switch one on or off, the preview also runs Meta's own dry run, which checks the change with Meta without making it.
- **Notes for agents**: Meta's Custom Audience and Lead Ads terms are accepted by a person in Meta. If a tool returns one of them, give the user the link and retry once they've accepted. `meta_ad_library_search` returns links to Meta's Ad Library website, not the ads: open them in a browser tool that isn't signed in to Facebook, or give the user the links. `meta_ad_library_search` works without a Meta connection.
- **Main tools**: `meta_ads_list_accounts`, `meta_ads_performance`, `meta_ads_list`, `meta_ads_get`, `meta_ads_diagnose`, `meta_ads_targeting_search`, `meta_ad_library_search`, `meta_ads_preview_mutation`, `meta_ads_execute_mutation`.

### LinkedIn Ads (`/mcp/linkedin-ads`, 10 tools)

- **Reads**: reports by campaign group, ad set and ad (`report_type` `campaign_group`, `campaign` and `creative`), plus daily, conversion, lead gen, demographics and reach reports, and sends, opens and clicks for message and conversation ads. Demographics split spend, clicks, conversions, leads and cost per lead by job title, seniority, job function, company, industry, company size, country and region. Campaign groups, ad sets, ads with their review status, conversions, lead forms, saved and matched audiences, targeting lookup (job titles, companies, skills) with audience size, and LinkedIn Ad Library search for a competitor's ads.
- **Changes** through `linkedin_ads_preview_mutation` and `linkedin_ads_execute_mutation`: campaign groups, ad sets and ads in nine formats, lead gen forms, matched audiences from company and contact lists, and Insight Tag conversions attached to ad sets.
- **Default**: campaign groups, ad sets and ads are created as drafts.
- **Naming**: LinkedIn's interface and its API use different names. A campaign in the interface is a campaign group in the API, an ad set is a campaign, and an ad is a creative.
- **Main tools**: `linkedin_ads_list_accounts`, `linkedin_ads_performance`, `linkedin_ads_list`, `linkedin_ads_get`, `linkedin_ads_targeting_lookup`, `linkedin_ad_library_search`, `linkedin_ads_preview_mutation`, `linkedin_ads_execute_mutation`.

### Microsoft Ads (`/mcp/microsoft-ads`, 11 tools)

- **Reads**: 20 report types with period comparisons, including keyword, search query, geographic, age and gender, LinkedIn profile demographics, share of voice, conversion and change history. Keyword research, Microsoft's recommendations, editorial status and scheduled Google imports.
- **Changes** through `microsoft_ads_preview_mutation` and `microsoft_ads_execute_mutation`: Search, Performance Max, Audience Network and Dynamic Search Ads campaigns, ad groups, ads, keywords and negatives, budgets and bid strategies, LinkedIn profile targeting, audiences, conversion goals, offline conversions, conversion value rules, Microsoft's recommendations and editorial appeals. Up to 100 changes in one previewed batch. Google Ads Search campaigns can be copied in. `microsoft_ads_bulk_download` exports an account as a bulk file, and `microsoft_ads_bulk_upload` applies one. `microsoft_ads_generate_ad_copy` drafts Responsive Search Ad headlines and descriptions from a landing page with Microsoft's own AI, without creating anything in the account.
- **Default**: new campaigns start paused, copied ones included, unless the user asks for them live.
- **Main tools**: `microsoft_ads_list_accounts`, `microsoft_ads_performance`, `microsoft_ads_list`, `microsoft_ads_get`, `microsoft_ads_targeting_lookup`, `microsoft_ads_generate_ad_copy`, `microsoft_ads_bulk_download`, `microsoft_ads_bulk_upload`, `microsoft_ads_preview_mutation`, `microsoft_ads_execute_mutation`.

### Reddit Ads (`/mcp/reddit-ads`, 9 tools)

- **Reads**: businesses, ad accounts, the profiles ads post as, and pixels. 20 report types, including community, keyword, interest, placement, country, device and conversions, with period comparisons. Community research with subscriber counts, keyword research with monthly views and Reddit's brand-safety check, audience size, delivery and bid estimates, and a diagnosis of ads that aren't delivering.
- **Changes** through `reddit_ads_preview_mutation` and `reddit_ads_execute_mutation`: campaigns, ad groups, posts and ads, community and keyword exclusions for an ad group or the whole account, customer-list and retargeting audiences, and Conversions API events. `operation="batch"` builds a campaign, ad group, post and ad in one preview, up to 50 changes.
- **Default**: new campaigns, ad groups and ads start paused unless the user asks for them live.
- **Main tools**: `reddit_ads_list_accounts`, `reddit_ads_performance`, `reddit_ads_list`, `reddit_ads_get`, `reddit_ads_diagnose`, `reddit_ads_targeting_lookup`, `reddit_ads_preview_mutation`, `reddit_ads_execute_mutation`.

## Guardrails

- **A preview before each change.** Every platform has a preview tool, which shows a change without making it, and an execute tool, which applies it. Claude and ChatGPT ask before running a change tool unless the user has set it to always allow.
- **Paused by default.** New Google Ads, Microsoft Ads and Reddit Ads campaigns start paused unless the user asks for them live. Meta Ads campaigns, ad sets and ads always start paused, and automated rules start switched off. LinkedIn Ads campaign groups, ad sets and ads are created as drafts.
- **View only per teammate.** On Max and Agency, a team owner sets each teammate to View only or Can edit for each platform. View only hides the change tools from that person and refuses any change.
- **A log of account calls.** Every tool call that reads or changes an account is logged with the user, tool, platform and time, plus the ad account when the call names one.
- **The platform's own change history.** Changes run as the user's own platform login, so Google Ads, Microsoft Ads and Meta Ads show that login in their change history.

## Notes for Agents

- Run `adplug_get_status` first.
- Before any change, including `microsoft_ads_bulk_upload`, show the user what will change, name the account and get a yes for that change (the ads skill's [audit guardrails](../../skills/ads/references/audit-guardrails.md) apply).
- Tell the user that new campaigns start paused, or as drafts on LinkedIn Ads (everywhere except Meta Ads they can ask for them live), and that an edit to something already live applies as soon as they approve it.
- Where `adplug_get_status` shows View only, report and don't attempt changes.
- On the Free plan, changes can be previewed but not applied, so say so before preparing one.

## Pricing

Current plans: https://adplug.app/pricing

## How It Fits the Skills

- **ads**: AdPlug gives the `ads` skill live accounts to work on: search terms, audiences, budgets, bids and the weekly review. Strategy and the read on results stay with the skill.
- **ad-creative**: ad and creative reports show which existing ads perform, the input `ad-creative` writes new variants from. LinkedIn Ad Library and Meta Ad Library search find competitors' ads and link to them, so an agent with a browser tool can read the copy.
- **attribution**: AdPlug returns each ad platform's own reported conversions. The `attribution` skill sets the source of truth they're read against.
- **conversion-tracking**: conversions by action in Google Ads, and conversion reports on the other platforms, show when a conversion action stops recording. AdPlug can also send conversions the user approves: Google Ads conversion uploads, Microsoft Ads offline conversions, and Meta Ads and Reddit Ads Conversions API events. Installing tags and server-side tracking stay with `conversion-tracking`.

## When Something Else Fits Better

- Reporting only, into sheets or BI tools: [Supermetrics](supermetrics.md) or [Coupler](coupler.md).
- One platform with deep control, or a self-hosted setup: that platform's own API, CLI or MCP server ([google-ads.md](google-ads.md), [meta-ads.md](meta-ads.md), [linkedin-ads.md](linkedin-ads.md)).
- Connectors across many non-ad SaaS tools: [Composio](composio.md) or [Cogny](cogny.md).
- See [REGISTRY.md](../REGISTRY.md#advertising) for the other multi-platform ad options.

Follow the user's explicit tool choice first.

## Links

- Site: https://adplug.app
- Integrations: https://adplug.app/integrations
- Google Ads MCP server: https://adplug.app/integrations/google-ads
- Meta Ads MCP server: https://adplug.app/integrations/meta-ads
- LinkedIn Ads MCP server: https://adplug.app/integrations/linkedin-ads
- Microsoft Ads MCP server: https://adplug.app/integrations/microsoft-ads
- Reddit Ads MCP server: https://adplug.app/integrations/reddit-ads
- Google Merchant Center MCP server: https://adplug.app/integrations/google-merchant-center
- Pricing: https://adplug.app/pricing
- LLM context: https://adplug.app/llms.txt
