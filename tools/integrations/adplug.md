# AdPlug

> **◆ Verified Partner integration.** AdPlug sponsors Marketing Skills. This integration
> is disclosed and vetted for fit; it does **not** change what any skill recommends. It's
> listed alongside the neutral options for the same job — use it when it's the right fit,
> not because it's a partner. See [Verified Partners](../REGISTRY.md#verified-partners).

A hosted MCP server that connects Google Ads, Meta Ads (Facebook and Instagram), LinkedIn Ads, Microsoft Ads (Bing Ads), Reddit Ads and Google Merchant Center to MCP clients such as Claude, ChatGPT, Claude Code and Codex. Agents read reports and make changes through separate preview and execute tools.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No public REST API. Every operation runs over MCP |
| MCP | ✓ | Remote server at `https://api.adplug.app/mcp` (53 tools, every connected ad platform), plus one URL per platform. OAuth sign-in |
| CLI | - | None |
| SDK | - | None. Connect from any MCP client that supports remote servers |

## When It Fits

- An agent should report on and change ad accounts on several platforms through one MCP connection, instead of one API and OAuth setup per platform.
- The user doesn't want to create a Google Cloud project, LinkedIn Marketing API app, Microsoft Entra app or Meta developer app.
- Changes should wait for the user: each one runs only from a preview.

## When Something Else Fits Better

- Reporting only, into sheets or BI tools: [Supermetrics](supermetrics.md) or [Coupler](coupler.md).
- One platform with deep control, or a self-hosted setup: that platform's own API, CLI or MCP server ([google-ads.md](google-ads.md), [meta-ads.md](meta-ads.md), [linkedin-ads.md](linkedin-ads.md)).
- Connectors across many non-ad SaaS tools: [Composio](composio.md) or [Cogny](cogny.md).
- See [REGISTRY.md](../REGISTRY.md#advertising) for the other multi-platform ad options.

Follow the user's explicit tool choice first.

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

## Authentication

- **Type**: OAuth sign-in in the browser. No API key.
- **Ad platforms**: a person connects each one at https://adplug.app/dashboard/connections with that platform's own sign-in (Google, Meta, LinkedIn, Microsoft or Reddit).
- **Not connected yet**: `adplug_get_status` returns the Connections page link. An agent can't complete a platform's sign-in, so it hands the user that link.
- **Clients without OAuth**: a personal server URL from the dashboard. It works like a password, so keep it in a secret manager, never in the repo.

## Setup

1. The user creates an AdPlug account at https://adplug.app and connects the ad platforms.
2. Add a server URL to the client (below) and sign in to AdPlug when the client asks.
3. Run `adplug_get_status` to confirm which platforms are connected.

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

### Custom connectors in Claude and ChatGPT

- **Claude (claude.ai, Desktop)**: add a custom connector named `AdPlug` with the server URL, keep the sign-in settings Claude detects, click Add, then Connect, sign in and Approve. On Team and Enterprise, an Owner adds it in Organization settings → Connectors first. AdPlug is also listed in Claude's connector directory (https://claude.ai/directory/connectors/adplug), which connects `https://api.adplug.app/mcp`.
- **ChatGPT** (paid plans): Plugins → Add → Add custom MCP server. Paste the name and server URL, keep OAuth, then Connect, sign in and Approve.

## Common Agent Operations

Each job starts after `adplug_get_status`.

### Turn Google Ads search terms into negative keywords

1. `google_ads_list_accounts` (manager accounts included, login customer ID detected for client accounts).
2. `google_ads_search_terms` for the period, and `google_ads_campaign_performance` for the same window's campaign clicks.
3. Before calling spend wasted, run the checks in the ads skill's [reading-google-ads-data.md](../../skills/ads/references/reading-google-ads-data.md): search terms are a sample, so compare disclosed search-term clicks with total campaign clicks. Zero conversions on a few clicks proves nothing. Work out the break-even CVR (CPC ÷ target CPA) a term needs to be worth keeping.
4. `google_ads_shared_set_criteria`, so negatives already on shared lists aren't suggested again.
5. `google_ads_preview_add_negatives` with the terms, match types and target (a campaign or a shared list).
6. After the user says yes, `google_ads_execute_add_negatives` with the returned `preview_id`, which adds exactly what was previewed.

```
> "Find Google Ads search terms from last month that spend without converting and suggest negatives. Don't add them yet."
```

### LinkedIn Ads cost per lead by job title, seniority and company

1. `linkedin_ads_list_accounts`.
2. `linkedin_ads_performance` with `report_type="demographics"` and `demographic_type="MEMBER_JOB_TITLE"`, then `MEMBER_SENIORITY`, then `MEMBER_COMPANY`. Rows carry spend, clicks, conversions, cost per conversion, Lead Gen Form leads and cost per lead. LinkedIn leaves out segments with fewer than 3 events, so rows can add up to less than the ad set totals, and its demographic figures are approximate and arrive late (see [linkedin-ads.md](linkedin-ads.md)).
3. For a targeting change, `linkedin_ads_targeting_lookup` with `action="audience_count"` for the audience size, then `linkedin_ads_preview_mutation` and, after the user says yes, `linkedin_ads_execute_mutation`.

```
> "LinkedIn Ads cost per lead by job title, seniority and company, last quarter. Flag who's spending without leads and what you'd exclude."
```

### One weekly check across Google Ads, Microsoft Ads, LinkedIn Ads and Meta Ads

1. `adplug_get_status` for the connected platforms.
2. **Google Ads**: `google_ads_account_performance` with no account IDs (every account in one call, manager accounts skipped), then `google_ads_campaign_performance` with `level="serving"` for campaigns that aren't serving.
3. **Microsoft Ads**: `microsoft_ads_list_accounts`, then `microsoft_ads_performance` with `report_type="campaign"` and `compare_previous_period=true`.
4. **LinkedIn Ads**: `linkedin_ads_list_accounts`, then `linkedin_ads_performance` with `report_type="campaign_group"` (what LinkedIn's interface calls campaigns).
5. **Meta Ads**: `meta_ads_list_accounts`, then `meta_ads_performance` with `report_type="campaign"`.
6. **Disapprovals and delivery**: `google_ads_query` on ad policy status, `linkedin_ads_list` for creatives and their review status, `microsoft_ads_list` with `entity_type="ads"` (editorial status, one ad group at a time), and `meta_ads_diagnose`.

```
> "Check Google Ads, Microsoft Ads, LinkedIn Ads and Meta Ads platform by platform: last week against the week before for spend, clicks, conversions and cost per conversion, plus anything that stopped spending, stopped converting or got disapproved."
```

Report platforms side by side, each with its attribution window, never summing conversions across different windows or definitions ([audit-guardrails.md](../../skills/ads/references/audit-guardrails.md)). One week against one week isn't a trend ([operating-check.md](../../skills/ads/references/operating-check.md)).

## Tools by Platform

### Google Ads (`/mcp/google-ads`, 17 tools)

- **Reads**: account, campaign, ad group, ad, keyword, location, bidding strategy, product and product group reports, segmented by date, day of week, hour, device or network. Serving status with Google's reasons, conversions by action, search terms (200 rows a page sorted by cost), shared negative lists, keyword ideas with forecasts, Google's Recommendations, and GAQL queries.
- **Changes**: `google_ads_preview_mutation` and `google_ads_execute_mutation` (`operation="help"` lists the supported operations); negatives through `google_ads_preview_add_negatives` and `google_ads_execute_add_negatives`.
- **Default**: new campaigns start paused unless the user asks for them live.
- **Main tools**: `google_ads_list_accounts`, `google_ads_account_performance`, `google_ads_campaign_performance`, `google_ads_daily_trends`, `google_ads_conversion_performance`, `google_ads_search_terms`, `google_ads_shared_set_criteria`, `google_ads_keyword_ideas`, `google_ads_recommendations`, `google_ads_query`, `google_ads_gaql_doc`, `google_ads_reporting_view_doc`, `google_ads_preview_mutation`, `google_ads_execute_mutation`, `google_ads_preview_add_negatives`, `google_ads_execute_add_negatives`.

### Google Merchant Center (`/mcp/google-merchant-center`, 13 tools)

- **Reads**: product counts by status, disapproval issues ranked by products affected with Google's fix, a 90-day daily status record, landing page price and availability checks, catalogue audits, Shopping ads and free listing performance, price competitiveness and best sellers, and Google Ads link status.
- **Changes**: `google_merchant_center_preview_mutation` and `google_merchant_center_execute_mutation` for products, custom labels, data sources, promotions, local and regional inventory, shipping and return policies, and account links. Up to 500 products per batch. A preview applies once and expires after 15 minutes.
- **Main tools**: `google_merchant_center_list_accounts`, `google_merchant_center_health`, `google_merchant_center_issues`, `google_merchant_center_products`, `google_merchant_center_performance`, `google_merchant_center_insights`, `google_merchant_center_data_sources`, `google_merchant_center_audit`, `google_merchant_center_settings`, `google_merchant_center_query`, `google_merchant_center_preview_mutation`, `google_merchant_center_execute_mutation`.

### Meta Ads (`/mcp/meta-ads`, 10 tools)

- **Reads**: ad accounts with their Facebook Pages and Instagram accounts. 10 report types (account, campaign, ad set, ad, daily by campaign, daily for the account, age and gender, placement, device, country) on 7-day click and 1-day view attribution unless the user asks for another window. Delivery diagnosis, targeting search with audience size, Meta Ad Library search, ad previews and the activity log.
- **Changes**: `meta_ads_preview_mutation` and `meta_ads_execute_mutation` for campaigns, ad sets, ads, creatives, budgets, audiences, customer lists (hashed before upload), custom conversions, Conversions API events, catalogues, lead forms, automated rules and A/B tests. Up to 200 new objects or 50 edits per batch. Campaign and ad set previews also run Meta's own validation.
- **Default**: campaigns, ad sets and ads always start paused; automated rules start switched off.
- **Notes for agents**: Meta's Custom Audience and Lead Ads terms must be accepted by a person in Meta. If a tool returns one of them, give the user the link and retry once accepted. `meta_ad_library_search` returns links to Meta's Ad Library website, not the ad content.
- **Main tools**: `meta_ads_list_accounts`, `meta_ads_performance`, `meta_ads_list`, `meta_ads_get`, `meta_ads_diagnose`, `meta_ads_targeting_search`, `meta_ad_library_search`, `meta_ads_preview_mutation`, `meta_ads_execute_mutation`.

### LinkedIn Ads (`/mcp/linkedin-ads`, 10 tools)

- **Reads**: reports by campaign group, campaign and creative (`report_type` `campaign_group`, `campaign`, `creative`), plus daily, conversion, lead gen, demographics and reach reports. Demographics by job title, seniority, job function, company, industry, company size, country and region. Targeting lookup with audience size and LinkedIn Ad Library search.
- **Changes**: `linkedin_ads_preview_mutation` and `linkedin_ads_execute_mutation` for campaign groups, campaigns, creatives, lead gen forms, matched audiences and Insight Tag conversions.
- **Default**: campaign groups, campaigns and creatives are created as drafts.
- **Naming**: a campaign in LinkedIn's interface is a campaign group in the API, an ad set is a campaign, and an ad is a creative.
- **Main tools**: `linkedin_ads_list_accounts`, `linkedin_ads_performance`, `linkedin_ads_list`, `linkedin_ads_get`, `linkedin_ads_targeting_lookup`, `linkedin_ad_library_search`, `linkedin_ads_preview_mutation`, `linkedin_ads_execute_mutation`.

### Microsoft Ads (`/mcp/microsoft-ads`, 11 tools)

- **Reads**: 20 report types with period comparisons, including keyword, search query, geographic, age and gender, LinkedIn profile demographics, share of voice, conversion and change history. Keyword research, Microsoft's recommendations, editorial status and scheduled Google imports.
- **Changes**: `microsoft_ads_preview_mutation` and `microsoft_ads_execute_mutation` for campaigns, ad groups, ads, keywords and negatives, budgets, bid strategies, audiences, conversion goals, offline conversions and editorial appeals. Up to 100 changes per batch. `microsoft_ads_bulk_download` exports an account as a bulk file and `microsoft_ads_bulk_upload` applies one.
- **Default**: new campaigns start paused, copied ones included, unless the user asks for them live.
- **Main tools**: `microsoft_ads_list_accounts`, `microsoft_ads_performance`, `microsoft_ads_list`, `microsoft_ads_get`, `microsoft_ads_targeting_lookup`, `microsoft_ads_generate_ad_copy`, `microsoft_ads_bulk_download`, `microsoft_ads_bulk_upload`, `microsoft_ads_preview_mutation`, `microsoft_ads_execute_mutation`.

### Reddit Ads (`/mcp/reddit-ads`, 9 tools)

- **Reads**: businesses, ad accounts, profiles and pixels. 20 report types, including community, keyword, interest, placement, country, device and conversions, with period comparisons. Community and keyword research, audience size, delivery and bid estimates, and delivery diagnosis.
- **Changes**: `reddit_ads_preview_mutation` and `reddit_ads_execute_mutation` for campaigns, ad groups, posts, ads, community and keyword exclusions, audiences and Conversions API events. `operation="batch"` takes up to 50 changes in one preview.
- **Default**: new campaigns, ad groups and ads start paused unless the user asks for them live.
- **Main tools**: `reddit_ads_list_accounts`, `reddit_ads_performance`, `reddit_ads_list`, `reddit_ads_get`, `reddit_ads_diagnose`, `reddit_ads_targeting_lookup`, `reddit_ads_preview_mutation`, `reddit_ads_execute_mutation`.

## Guardrails

- Every platform has a preview tool, which shows a change without making it, and an execute tool, which applies the previewed change.
- New campaigns start paused on Google Ads, Microsoft Ads and Reddit Ads unless the user asks for them live, always start paused on Meta Ads, and are created as drafts on LinkedIn Ads.
- Team plans can set a teammate to View only per platform, which hides the change tools for that person.
- Changes run as the user's own platform login, so they appear in each platform's change history under that login.

Notes for agents: before any change, including `microsoft_ads_bulk_upload`, show the user what will change, name the account and get a yes for that change (the ads skill's [audit guardrails](../../skills/ads/references/audit-guardrails.md) apply). An edit to something already live applies as soon as it's executed. Where `adplug_get_status` shows View only, report and don't attempt changes. On the free plan, changes can be previewed but not applied, so say so before preparing one.

## Pricing

Current plans: https://adplug.app/pricing

## How It Fits the Skills

- **ads**: live account data and changes for the `ads` skill's audits and weekly checks. Strategy and the read on results stay with the skill.
- **attribution**: AdPlug returns each ad platform's own reported conversions. The `attribution` skill sets the source of truth they're read against.
- **conversion-tracking**: conversion reports show when an action stops recording. Installing tags and server-side tracking stay with `conversion-tracking`.

## Links

- Site: https://adplug.app
- Integrations: https://adplug.app/integrations
- Pricing: https://adplug.app/pricing
- LLM context: https://adplug.app/llms.txt
