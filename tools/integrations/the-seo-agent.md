# The SEO Agent

SEO platform with a hosted MCP server, REST API, and GitHub Action for technical site audits, Google Search Console opportunities, keyword research, article drafts, and publishing to a CMS or a GitHub pull request.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| MCP | ✓ | Remote Streamable HTTP at `https://www.theseoagent.ai/mcp` (OAuth 2.1 + PKCE) |
| API | ✓ | REST API at `https://www.theseoagent.ai/api/v1` (audits, keyword research, draft generation, publish) |
| CLI / Action | ✓ | GitHub Action `jeremy665/seo-agent-action@v1` |
| SDK | - | Use MCP or REST API directly |

## Authentication

### Remote MCP
- **Server URL**: `https://www.theseoagent.ai/mcp`
- **Auth**: OAuth 2.1 with PKCE and Dynamic Client Registration (no API key required)

```bash
claude mcp add --transport http the-seo-agent https://www.theseoagent.ai/mcp
```

### REST API
- **Type**: Workspace API key (`sk_live_...`)
- **Header**: `Authorization: Bearer $SEOAGENT_API_KEY`
- **Env var**: `SEOAGENT_API_KEY`
- **Get key**: Settings > API Keys at https://www.theseoagent.ai/settings/api-keys

## Common Agent Operations

### Start a technical SEO and AI crawler audit

Audits run asynchronously: the call returns a job ID to poll.

```bash
curl -X POST https://www.theseoagent.ai/api/v1/agents/audit \
  -H "Authorization: Bearer $SEOAGENT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"domain": "example.com"}'
```

### Poll the job

```bash
curl https://www.theseoagent.ai/api/v1/jobs/{job_id} \
  -H "Authorization: Bearer $SEOAGENT_API_KEY"
```

### Typical MCP tool flow

1. `get_workspace_status`: check the active project, connected CMS, and Search Console status
2. `get_site_audit`: read technical SEO issues and AI crawler access (`GPTBot`, `ClaudeBot`, `PerplexityBot`)
3. `get_seo_opportunities`: pull Search Console pages ranking in positions 4 to 20
4. `research_keywords`: fetch search volume and difficulty for target topics
5. `save_article` / `publish_article`: draft, then publish to WordPress, Shopify, Webflow, Ghost, Wix, a GitHub pull request, or a webhook. Confirm with the user before calling `publish_article`.

## When to Use

- Combining Search Console opportunities, keyword data, and publishing to a CMS or GitHub pull request in one workflow. Search Console alone covers the opportunities for free; Semrush or Ahrefs cover keyword and competitor data.

## Limits

- Search Console data, keyword volumes, and CMS publishing require an active workspace.
- Publishing changes a live site or opens a pull request; keep it behind user confirmation.

## Relevant Skills

- `seo-audit`
- `ai-seo`
- `content-strategy`
- `programmatic-seo`

## Links

- [Website and API settings](https://www.theseoagent.ai)
- [MCP server repository](https://github.com/jeremy665/theseoagent-mcp)
- [GitHub Action](https://github.com/jeremy665/seo-agent-action)
