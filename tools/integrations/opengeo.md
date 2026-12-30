# OpenGEO

Technical checks for how AI crawlers read a public web page, plus repeated buyer-prompt runs in ChatGPT and Google AI Overviews from a coding agent. This guide was contributed by the tool's maker.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | Use the MCP server |
| MCP | ✓ | Hosted, Streamable HTTP: `https://mcp.getopengeo.com/mcp` |
| CLI | ✓ | Open-source agent skill (MIT): `npx skills add cooleryu/opengeo` |
| SDK | - | Not available |

The two parts do different jobs. The MCP server checks pages. The skill runs prompts, compares cited pages, and drafts changes in a local repo.

## Authentication

- **MCP**: None. No account, API key, or OAuth.
- **Skill**: No LLM API key. Prompt runs use a local Playwright browser session.

## Setup

### MCP - Claude Code

```bash
claude mcp add --transport http opengeo https://mcp.getopengeo.com/mcp
```

### MCP - JSON config

```json
{
  "mcpServers": {
    "opengeo": {
      "type": "http",
      "url": "https://mcp.getopengeo.com/mcp"
    }
  }
}
```

### Skill

```bash
npx skills add cooleryu/opengeo
```

## Common Agent Operations

### MCP - Check one page

Tool: `check_page`. Input: one public HTTPS URL (`url`). Read-only.

```text
Check https://example.com/pricing with OpenGEO. List each failed check and the evidence for it.
```

Runs 14 rule-based checks covering:

- `robots.txt` rules for `OAI-SearchBot`, `ChatGPT-User`, `Googlebot`, `PerplexityBot`, and `Claude-SearchBot`
- `robots.txt` rules for `GPTBot`, `Google-Extended`, `ClaudeBot`, and `CCBot`, reported separately
- HTTP status, `noindex`, `nosnippet`, and `data-nosnippet`
- Main copy and pricing in the server-rendered HTML
- `<h1>`, canonical, and `Organization` or `SoftwareApplication` JSON-LD

### MCP - Compare two pages

Tool: `compare_pages`. Input: your page (`url`) and a competitor page (`competitor_url`), both public HTTPS URLs. Read-only.

```text
Compare https://example.com with https://example.org using OpenGEO. Show only the checks where they differ.
```

### Skill - Run buyer prompts

```text
Use OpenGEO to run these buyer prompts several times each in ChatGPT and Google AI Overviews. Report mentions, first picks, and website citations as counts over runs.
```

### Skill - Compare cited pages and draft changes

```text
Use OpenGEO to compare our page with the competitor pages cited in those answers. Draft a diff and leave unconfirmed facts as [TODO:].
```

The skill waits for approval before changes are applied. Run it again after deploy to verify the result.

## Key Metrics

- **Brand mention** - The answer names the brand
- **First pick** - The brand is the first recommendation in the answer
- **Website citation** - The answer cites the brand's official website
- **`fan_out_queries`** - The searches ChatGPT ran while preparing the answer

Report ChatGPT and Google AI Overviews separately, with the number of runs.

## When to Use

- Checking a page after a `robots.txt` change, redesign, or framework migration
- Finding copy or pricing that is missing until JavaScript runs
- Comparing one page with a competitor page on the same checks
- Sampling buyer prompts from a coding agent that also has the site's repo open

## When Another Option Fits

- **CDN or WAF blocks**: the ai-seo skill's `scripts/check-ai-crawlers.mjs` with `--probe` sends each crawler's user agent to a sample URL
- **More engines or ongoing monitoring**: [omnia](omnia.md) (◆ partner) covers seven AI surfaces with history and reports
- **Raw answers over an API**: [cloro](cloro.md) returns answers and cited sources per country
- **A small prompt set**: run each prompt 3 to 5 times by hand and log the results in a spreadsheet
- **`llms.txt`**: not covered by the 14 checks

## Limits

- Public HTTPS pages only
- Reads the initial HTML and does not run JavaScript
- Per-host rate limits
- Results are cached for 10 minutes, so wait 10 minutes before checking a page again after a deploy
- Prompt runs drive the ChatGPT and Google web pages in a browser, so a layout change can break a run and each platform's terms apply

## Pricing

The MCP server and the skill are free. The maker also sells a separate one-time service for $99.

## Relevant Skills

- ai-seo
- seo-audit
- schema
- competitors
- copywriting
