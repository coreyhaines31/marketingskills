# Tenured

Remote MCP server and REST API serving dated, quote-verified practitioner playbooks across marketing, SEO/AEO, copywriting, landing pages, paid ads, lifecycle email, sales, product, design, and engineering.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | Read-only REST endpoints for catalog, search, and lesson lookup (`/v1/*`) |
| MCP | ✓ | Streamable HTTP remote server at `https://asktenured.com/mcp` |
| CLI | - | Use REST API or MCP directly |
| SDK | - | Standard HTTP / MCP clients |

## Authentication

- **MCP**: OAuth 2.1 (PKCE) via `https://asktenured.com/mcp`, or optional Bearer API key header (`Authorization: Bearer {TENURED_API_KEY}`)
- **REST API**: API key in `Authorization: Bearer {TENURED_API_KEY}` header (public catalog endpoint `/v1/courses` requires no authentication)
- **Get key**: Request a free key at [asktenured.com](https://asktenured.com/#access) and store it in `TENURED_API_KEY` (never commit keys to the repo)

## MCP Setup

Add the remote MCP server to your client configuration:

```json
{
  "mcpServers": {
    "tenured": {
      "url": "https://asktenured.com/mcp"
    }
  }
}
```

### MCP Tools

| Tool | Purpose |
|------|---------|
| `find_lessons` | Browse all 44 courses and 300+ lessons by `courses`, `query`, or `department` (unmetered) |
| `get_lessons` | Fetch 1–5 matching playbooks in one call (`detail: "brief"` or `detail: "full"` with verbatim quotes and source URLs) |
| `request_subject` | Request a topic not yet covered in the catalog |

## Common Agent Operations

### List available courses (no auth required)

```bash
curl -s "https://asktenured.com/v1/courses"
```

### Query playbooks for a specific marketing task

```bash
curl -sG \
  -H "Authorization: Bearer $TENURED_API_KEY" \
  --data-urlencode "q=landing page hero copy and section order" \
  "https://asktenured.com/v1/ask?format=md"
```

### Fetch a specific lesson with full verbatim quotes and sources

```bash
curl -s \
  -H "Authorization: Bearer $TENURED_API_KEY" \
  "https://asktenured.com/v1/lessons/seo/get-brand-recommended?format=md&detail=full"
```

### Query JSON output for programmatic workflows

```bash
curl -sG \
  -H "Authorization: Bearer $TENURED_API_KEY" \
  --data-urlencode "q=lifecycle email deliverability rules" \
  "https://asktenured.com/v1/ask"
```

## Links

- Documentation: https://asktenured.com/docs
- Public Catalog: https://asktenured.com/catalog
- Machine-readable Index: https://asktenured.com/llms.txt
- Official MCP Registry: `com.asktenured/mcp`
