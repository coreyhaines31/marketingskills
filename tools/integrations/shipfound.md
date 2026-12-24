# Shipfound

Hosted MCP server that gives a coding agent the data and checks for growth work on a site: AI answer checks, content research and gates, funnels, A/B tests, web analytics, and a check from outside that a shipped change is live. The agent does the work in the user's repo; the user merges, posts, and sends.

## When to Use

Use when the user builds their own product with a coding agent and wants the agent to act on growth data as well as read it: find which channel brings signups, see whether AI engines name the product, write a page and check it before the pull request, run an A/B test on a page, or confirm that a merged change is live.

It is not a prompt-monitoring dashboard for a brand team, and it has no REST API, so it does not fit scheduled exports or scripts. For a single AI visibility check, asking the engines by hand and noting who is named is enough. See the ai-seo skill for monitoring tools and a DIY method.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | No public REST API documented |
| MCP | ✓ | Remote Streamable HTTP server at `https://api.shipfound.co/mcp`; OAuth or API key |
| CLI | - | None |
| SDK | - | None for general use |

## Authentication

- **OAuth**: sign in with a Shipfound account when the client asks. No key goes in the config.
- **API key** (CI, or a machine without a browser): create one in the Shipfound app. It starts with `wl_` and has a daily spending cap. Send it as `Authorization: Bearer $SHIPFOUND_API_KEY`. Keep it in an environment variable or secret manager, never in the repo.

## MCP Setup

**Claude (web, desktop) and ChatGPT**

Add `https://api.shipfound.co/mcp` as a custom connector and sign in.

**Claude Code**

```bash
claude mcp add --transport http shipfound https://api.shipfound.co/mcp
```

Then run `/mcp`, choose shipfound, and authenticate.

**Codex**

```bash
codex mcp add shipfound --url https://api.shipfound.co/mcp
codex mcp login shipfound
```

With an API key instead of OAuth:

```bash
claude mcp add --transport http shipfound https://api.shipfound.co/mcp --header "Authorization: Bearer $SHIPFOUND_API_KEY"
codex mcp add shipfound --url https://api.shipfound.co/mcp --bearer-token-env-var SHIPFOUND_API_KEY
```

## Common Agent Operations

Call `workspace` first. It says whether the user is signed in, which site the session works on, and the balance.

| Job | Tool | Input | Cost |
|-----|------|-------|------|
| Which channel brings signups | `analytics` | `{ "report": "channels" }` | Free |
| Traffic from AI assistants | `analytics` | `{ "report": "ai_search" }` | Free |
| Where visitors drop before signup | `funnel_check` | `{ "url": "https://yourproduct.com/pricing" }` | Free |
| Who AI engines name for buyer questions | `visibility` | none (reads the latest check) | Free |
| Ask the engines again | `visibility_run` | none | $2.80; the first is free |
| Research for one page, with sources | `content_brief` | `{ "type": "answer_page", "topic": "..." }` | $0.10 |
| Check a draft before the pull request | `check_content` | `{ "type": "answer_page", "markdown": "...", "facts": [...] }` | Free |
| Size and start an A/B test | `experiment_create` | `key`, `name`, `hypothesis`, `path`, `goal` | Free |
| Read a test | `experiment_results` | `{ "key": "pricing-headline" }` | Free |
| Confirm a change is live | `record_action`, then `verify` | the pull request and the live URL | Free |

Example: write one page and check it.

1. `content_brief` with `{ "type": "answer_page", "topic": "best invoicing tool for freelancers" }`. It returns facts with source URLs, the questions people also ask, and gaps in the pages that rank.
2. Write the page in the repo from those facts.
3. `check_content` with the Markdown and the same `facts`. It flags numbers with no source, unsupported claims, and broken links to the user's own pages.
4. Open the pull request for the user to review.

`analytics`, `funnel_check`, and the A/B tests need the site's tracking script installed first (`tracking_install` returns it).

## Costs and Limits

- Paid tools state their price in the tool description. Ask the user before a call that costs more than $1.
- A new account starts with $10 of balance to use within 30 days, no card. After that the balance is topped up. See [pricing](https://www.shipfound.co/pricing).
- Analytics is free up to 100k events a month, then $2 per 100k.
- AI answers vary between runs. Report "named in N of 4 runs", not a yes or no from one run.
- Do not call a paid tool again to get a different answer.

## Docs

- [Setup for each client](https://www.shipfound.co/mcp)
- [Pricing](https://www.shipfound.co/pricing)
- [MCP reference on GitHub](https://github.com/shipfound/shipfound)
