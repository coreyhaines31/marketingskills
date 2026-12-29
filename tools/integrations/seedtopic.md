# SeedTopic

Self-serve Reddit publishing, commenting, and subreddit rule pre-check platform with a Customer REST API (`/api/client/v1`) and a zero-dependency Python MCP server (`seedtopic-mcp`). Supports 0-credit subreddit rule and deletion-risk pre-checks, immediate or scheduled posting with 4 retention tiers (48h / 7d / 14d / 30d), 5-credit comments and OP replies, and independent logged-out survival verification.

Facts below were checked against [seedtopic.com/api-docs](https://seedtopic.com/api-docs), [seedtopic.com/en/features/reddit-marketing-api](https://seedtopic.com/en/features/reddit-marketing-api), and [Pocketaigc/seedtopic-mcp](https://github.com/Pocketaigc/seedtopic-mcp) (`v0.2.0`) on 2026-12-18.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | OpenAPI 3.1 REST over HTTPS (`/api/client/v1/*`). Supports catalog lookup, subreddit rule lookup, 0-credit order previews, idempotent order creation (up to 50 items/batch), cancellation, and 12 webhook events. [API Docs](https://seedtopic.com/api-docs) |
| MCP | ✓ | MIT-licensed, zero-dependency Python 3.10+ stdio server (`seedtopic-mcp v0.2.0`, 7 tools) with an offline zero-key `--demo` mode. [GitHub](https://github.com/Pocketaigc/seedtopic-mcp) |
| CLI | ✓ | Built-in CLI flags on `seedtopic-mcp` (`--demo --self-check`, `--list-tools`, `--print-config <client>`). |
| SDK | - | Standard HTTP/cURL/Python/Node calls against OpenAPI 3.1 ([OpenAPI YAML](https://seedtopic.com/api-docs/openapi.yaml)). |

## Authentication

- **API key**: Create a scoped Bearer key (`st_live_...` for production or `st_test_...` for sandbox) in the SeedTopic API Center (`/app#api-center`).
- Store the key in `SEEDTOPIC_API_KEY` or a secret manager and pass it as `Authorization: Bearer $SEEDTOPIC_API_KEY`. Never commit keys to a repository or log them.
- **Scopes**: Use least-privilege scopes (`account:read`, `wallet:read`, `orders:read` for read-only workflows; add `orders:write` for previews/order creation and `orders:cancel` for pre-dispatch cancellation).
- **No key needed for offline demo**: Running `seedtopic-mcp --demo` runs strictly offline with zero outbound network calls and blocks all write tools with `DEMO_MODE_READ_ONLY`.
- **User-Agent note**: Send a custom `User-Agent` header (for example `SeedTopic-Client/1.0`) when calling from Python `urllib` to avoid Cloudflare 403 error 1010.

## Setup

### Verify offline via MCP (no API key, zero network calls)

```bash
uvx --from git+https://github.com/Pocketaigc/seedtopic-mcp@refs/tags/v0.2.0 seedtopic-mcp --demo --self-check
```

### Connect over MCP

Claude Desktop or Cursor (`claude_desktop_config.json` / `~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "seedtopic": {
      "command": "uvx",
      "args": [
        "--from",
        "git+https://github.com/Pocketaigc/seedtopic-mcp@refs/tags/v0.2.0",
        "seedtopic-mcp"
      ],
      "env": {
        "SEEDTOPIC_API_KEY": "YOUR_SEEDTOPIC_API_KEY"
      }
    }
  }
}
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.seedtopic]
command = "uvx"
args = ["--from", "git+https://github.com/Pocketaigc/seedtopic-mcp@refs/tags/v0.2.0", "seedtopic-mcp"]
env_vars = ["SEEDTOPIC_API_KEY"]
```

## How the MCP Server Works

| Tool | Mode | REST API v1 Route | Purpose |
|------|------|-------------------|---------|
| `seedtopic_get_account` | Read-only | `GET /api/client/v1/me` + `/wallet` + `/capabilities` | Account identity, credit balance, and quotas |
| `seedtopic_list_catalog` | Read-only | `GET /api/client/v1/catalog` | List `post` (`48h`/`7d`/`14d`/`30d`) and `comment` products |
| `seedtopic_list_orders` | Read-only | `GET /api/client/v1/orders` | Paginated order list with status and date filters |
| `seedtopic_get_order` | Read-only | `GET /api/client/v1/orders/{order_id}` | Delivery receipt, verified permalink, warranty, and 24h/48h/72h exposure |
| `seedtopic_preview_order` | Read-only (0 credits) | `POST /api/client/v1/order-previews` | Subreddit rule & flair check, 3-tier deletion-risk advisory, exact quote, and version locks |
| `seedtopic_create_order` | Write (Idempotent) | `POST /api/client/v1/orders` | Submit post, comment, or OP reply (`reply_as="op"`) order with `Idempotency-Key` |
| `seedtopic_cancel_order` | Write (Idempotent) | `POST /api/client/v1/orders/{order_id}/cancel` | Cancel an unstarted scheduled order before dispatch |

## Common Agent Operations

### 1. Look up live catalog and subreddit rules (0 credits)

```bash
curl -sS "https://seedtopic.com/api/client/v1/catalog" \
  -H "Authorization: Bearer $SEEDTOPIC_API_KEY" \
  -H "User-Agent: SeedTopic-Client/1.0"

curl -sS "https://seedtopic.com/api/client/v1/boards" \
  -H "Authorization: Bearer $SEEDTOPIC_API_KEY" \
  -H "User-Agent: SeedTopic-Client/1.0"
```

### 2. Pre-check a draft against subreddit rules and quote credits (0 credits)

Pass a bare subreddit name in `items[].target` (for example `"SaaS"`, not `"r/SaaS"`), and resolve `product_id` from `/catalog`:

```http
POST https://seedtopic.com/api/client/v1/order-previews
Authorization: Bearer {key}
Content-Type: application/json
X-SeedTopic-Risk: 1

{
  "product_id": "<post_product_id>",
  "retention_tier": "48h",
  "items": [
    {
      "target": "SaaS",
      "title": "How we reduced onboarding drop-off with interactive checklists",
      "body": "Sharing concrete benchmarks and lessons learned from our last release..."
    }
  ]
}
```

Inspect `creation_allowed`, `balance_sufficient`, required flair, and `content_risk_precheck.overall_risk_level` before placing a write order.

### 3. Create an idempotent order and poll logged-out verification

Pass the exact version locks returned by `/order-previews` along with a caller-generated `Idempotency-Key` to `POST /api/client/v1/orders`, then poll `GET /api/client/v1/orders/{order_id}` for `items[].publication.permalink` and logged-out visibility verification status.

## Official Documentation

- [SeedTopic REST API Documentation (OpenAPI 3.1)](https://seedtopic.com/api-docs)
- [Reddit Marketing API Overview](https://seedtopic.com/en/features/reddit-marketing-api)
- [Pay-as-you-go Credit Pricing Overview](https://seedtopic.com/en/pricing-overview)
- [DIY Reddit MCP vs. SeedTopic MCP Comparison](https://seedtopic.com/en/compare/diy-reddit-mcp-vs-seedtopic-mcp)
- [Official MCP Server Repository (`Pocketaigc/seedtopic-mcp`)](https://github.com/Pocketaigc/seedtopic-mcp)
