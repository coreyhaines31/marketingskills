# The SEO Agent

SEO and AI search visibility platform with a hosted OAuth 2.1 MCP server (listed in the official Claude Directory), REST API, GitHub Action, and MIT-licensed standalone agent skills. Covers technical site audits, live Google Search Console quick wins, measured keyword research, fact-checked article generation, and CMS or GitHub PR publishing.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| MCP | ✓ | Remote Streamable HTTP at `https://www.theseoagent.ai/mcp` (23 tools, OAuth 2.1 + PKCE, zero delete tools) |
| API | ✓ | REST API at `https://www.theseoagent.ai/api/v1` (audits, keyword research, draft generation, publish) |
| CLI / Action | ✓ | GitHub Action (`jeremy665/seo-agent-action@v1`) and standalone MIT skills (`npx skills add jeremy665/AI-SEO-Agent`) |
| SDK | - | Use MCP or REST API directly |

## Authentication

### Option 1: Remote MCP (Recommended for Claude / Claude Code)
- **Directory listing**: https://claude.ai/directory/connectors/the-seo-agent
- **Server URL**: `https://www.theseoagent.ai/mcp`
- **Auth**: OAuth 2.1 with PKCE and Dynamic Client Registration (no API key required)

### Option 2: REST API
- **Type**: Workspace API Key (`sk_live_...`)
- **Header**: `Authorization: Bearer {api_key}`
- **Env var**: `SEOAGENT_API_KEY`
- **Get key**: Settings > API Keys at https://www.theseoagent.ai/settings/api-keys

## Common Agent Operations

### Run a Technical SEO & AI Crawler Audit (API)

```bash
POST https://www.theseoagent.ai/api/v1/agents/audit
Authorization: Bearer $SEOAGENT_API_KEY
Content-Type: application/json

{
  "domain": "example.com"
}
```

### Poll Async Job Result

```bash
GET https://www.theseoagent.ai/api/v1/jobs/{job_id}
Authorization: Bearer $SEOAGENT_API_KEY
```

### Common MCP Tool Workflow (23 Tools, Zero Delete Tools)

1. `get_workspace_status` - Verify active project, connected CMS, and Search Console status
2. `get_site_audit` - Read technical SEO issues and AI crawler access checks (`GPTBot`, `ClaudeBot`, `PerplexityBot`)
3. `get_seo_opportunities` - Pull live Google Search Console striking-distance pages (positions 4 to 20)
4. `research_keywords` - Fetch measured search volume and difficulty for target topics
5. `save_article` / `publish_article` - Draft and publish to WordPress, Shopify, Webflow, Ghost, Wix, GitHub PR, or Webhook (always confirm with the user before calling `publish_article`)

## When to Use

- Combining live Google Search Console quick wins, measured keyword data, and CMS or GitHub PR publishing inside one agent workflow
- Running standalone local audits or GitHub blog PR publishing without an account via the MIT skill pack

## Limits

- Live Search Console, keyword volume, and CMS publishing via the hosted MCP/API require an active workspace
- Standalone MIT skills (`jeremy665/AI-SEO-Agent`) run locally with no account but do not include hosted search-volume APIs

## Relevant Skills

- `seo-audit`
- `ai-seo`
- `content-strategy`
- `programmatic-seo`
- `site-architecture`

## Links

- [Official Claude Directory Connector](https://claude.ai/directory/connectors/the-seo-agent)
- [MIT Skills Repository](https://github.com/jeremy665/AI-SEO-Agent)
- [MCP Server Repository](https://github.com/jeremy665/theseoagent-mcp)
