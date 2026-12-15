# Serpzilla

> **◆ Verified Partner integration.** Serpzilla sponsors Marketing Skills. This integration is disclosed and vetted for fit; it does **not** change what any skill recommends. It's listed here alongside the neutral options for the same job — use it when it's the right fit, not because it's a partner. See [Verified Partners](../REGISTRY.md#verified-partners).

Serpzilla is a marketplace for paid link placements. Use its MCP server to check which sites on a user's list offer placements, compare formats and prices, and track orders.

See the [quick start](../serpzilla/README.md) for a worked example with a domain list and budget. Use the [task and coverage map](../serpzilla/coverage-map.md) to match a request to the data Serpzilla can provide.

## When to use the Serpzilla skills

A Serpzilla MCP connection is enough to check a list of domains from a link-building plan, compare placement prices, or look up an order.

For ongoing work, install `serpzilla` for guidance on managing projects, orders, and placements through MCP. Add `serpzilla-seo` when you want the agent to turn a target page and budget into a shortlist of sites and a cost estimate. See the [official Serpzilla skills and installation instructions](https://github.com/SerpzillaOfficial/agent-skills#readme).

## Capabilities

| Integration | Available | Notes |
|---|---|---|
| API | ✓ | [Serpzilla API documentation](https://serpzilla.com/api/) |
| MCP | ✓ | Remote HTTP server at `https://mcp.serpzilla.com/mcp/marketingskills` |
| CLI | - | Use an MCP client |
| SDK | - | No SDK documented |

## Authentication

Connect a Serpzilla advertiser account. On first use, the client opens Serpzilla's sign-in page. Ask the user to enter their account email and [API token](https://passport.serpzilla.com/security/token/) there. Keep the token out of chat, commands and logs. Search and comparison work with a zero balance.

## MCP setup

If the client already exposes Serpzilla tools, call `get_user_info` to verify sign-in. Otherwise run the command for the user's client:

```bash
# Claude Code
claude mcp add --transport http serpzilla https://mcp.serpzilla.com/mcp/marketingskills

# Codex
codex mcp add serpzilla --url https://mcp.serpzilla.com/mcp/marketingskills
```

In other remote MCP clients, add the same URL in the connector settings. After sign-in, call `get_user_info` and check that it returns the balance. For sign-in issues, see the [MCP setup guide](https://serpzilla.com/api/mcp/).

## Check a list of sites

Start with the target page, market, budget and domains from the user's [link-building plan](../../skills/link-building/SKILL.md). If they want to check a single domain without saving it, pass `donor_domain` to the search for the chosen format. For a list, explain that Favorites saves the domains in their account. Use a list the user selected or create one with `favorites_add_list`.

For example, given two competitor backlink domains and the ID of the chosen list, the MCP calls are:

```text
favorites_add_domains(lists_ids=[list_id], domains_names=["example.org", "example.net"])
favorites_get_domains(favorite_list_id=list_id, is_available_to_buy=true)
```

Read all result pages. Report the matching domains, available formats and prices in the account currency. Mark missing domains as unverified unless the response establishes their status. To search within the list, pass `favorite_lists_ids=[list_id]` and `is_in_favorite_lists=true` to the format's search tool. Direct outreach remains an option for sites without a listed placement.

When suggesting similar sites, use the user's full original domain list as the reference, including domains without a confirmed Serpzilla offer. Match by language, domain zone and available traffic or authority metrics. Exclude every original domain from the new suggestions. For each suggestion, name the original site it resembles and the signals they share. If metrics are unavailable, say which observable signals you used, such as language and domain zone. See the [similar-site selection guide in `serpzilla-seo`](https://github.com/SerpzillaOfficial/agent-skills/blob/5942e2450c8185235422f34aefc5551da71d2875/skills/serpzilla-seo/references/similar-sites.md).

## Compare placement formats

See the [official Serpzilla format table](https://github.com/SerpzillaOfficial/agent-skills/blob/5942e2450c8185235422f34aefc5551da71d2875/skills/serpzilla/SKILL.md#formats) for placement types, link locations, and billing.

Use `list_projects` to identify the project and `get_project_content_list` to find the promoted URL for a rental search.

| Placement | Search | Price |
|---|---|---|
| Guest post or link insertion | `search_sites(project_id, link_type)`. Use `news` for an article supplied by the advertiser, `review` for one written by the publisher, `link` for a link in a new news piece, or `archive` for an insertion in an existing article. | One-time fee |
| Niche Edits (a link in a page block) | `search_rent_sites(url_id)` | Monthly rate, charged daily |
| Contextual Links (existing words on the page become the anchor) | `search_context_sites(url_id, keywords)` | Monthly rate, charged daily |

Compare the price for the requested format. For rentals, use the selected page's price from fresh search results. Label traffic and authority estimates with their source. Apply the link-building skill's [paid placement risk policy](../../skills/link-building/references/risk-policy.md) when discussing a shortlist.

## Approve and track an order

Show the selected sites, formats, target URLs and prices. For a one-time order, show the total, balance and amount remaining. For rentals, show the monthly rates and combined daily charge: each active placement costs 1/30 of its monthly rate per day. Ask the user to approve the exact order before calling `purchase_placement`, `purchase_rent_placement` or `purchase_context_placement`. If a price or selection changes, ask again.

Use `get_project_placements(project_id, page=1, limit=250)` to check order status. If the user asks for the full list, read the remaining pages and check the count against `nof`. If a purchase times out, check existing placements before attempting another purchase. When the user wants a published placement verified, inspect the link on the page and compare its destination and any agreed link attributes with the order.

