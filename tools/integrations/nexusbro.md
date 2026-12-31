# NexusBro

Audit up to five pages of a public website from a chat app with remote MCP support. The hosted server requires no installation or API key.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST API with a Pro Max API key |
| MCP | ✓ | Streamable HTTP, no authentication |
| CLI | - | |
| SDK | - | |

## Setup

In a chat app, add `https://nexusbro.com/api/agents/mcp` as a remote MCP server with no authentication. In Claude Code, run:

```bash
claude mcp add --transport http nexusbro https://nexusbro.com/api/agents/mcp
```

For REST access, generate a key in Settings → API Keys. Store it in an environment variable and send it in the Authorization header as a bearer token.

## Common Agent Operations

| Tool | Example input | Result |
|------|---------------|--------|
| `audit_checks` | `{}` | Lists available checks without scanning a site or creating a report |
| `audit_website` | `{"url":"https://example.com"}` | Returns a health score, issues by severity, suggested fixes and a report link |

Each audit saves an unlisted report on nexusbro.com. Anyone with the link can open it. Confirm that sharing is acceptable before submitting a pre-launch site.

## Limits

The hosted MCP audit samples public pages and has a daily free quota. It checks SEO, speed, links, accessibility and security headers. Use the score to compare the sampled pages before and after fixes. For search traffic and query data, consult Google Search Console.

## Docs

[API and MCP reference](https://nexusbro.com/api-docs#mcp) · [Chat app setup](https://nexusbro.com/connect)
