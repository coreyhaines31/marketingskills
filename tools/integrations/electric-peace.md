# Electric Peace

Custom art QR codes, animated GIFs, avatars and YouTube thumbnails that an agent can order for a buyer to pay for through Stripe Checkout.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST: read the catalog, create an unpaid order, check order status |
| MCP | ✓ | Hosted Streamable HTTP server with `list_products`, `create_order` and `get_order_status` |
| CLI | - | |
| SDK | - | |

## Authentication

No API key or account is required to connect. The buyer pays through the Stripe Checkout link returned by an order. Nothing is charged or generated before payment.

## Setup

MCP client configuration:

```json
{
  "mcpServers": {
    "electric-peace": {
      "url": "https://electricpeace.xyz/mcp"
    }
  }
}
```

For stdio clients (Node.js 18 or later), use the command `npx` with arguments `["-y", "github:electricpeace/electric-peace-mcp"]`.

## Common Agent Operations

### Read products and prices

```bash
curl -s https://electricpeace.xyz/api/v1/catalog
```

MCP equivalent: `list_products`. Use the live catalog for current prices and required fields.

| Product | ID | Price (USD) |
|---------|----|-------------|
| Art QR code | `art_qr` | $10 |
| Animated GIF | `gif` | $10 |
| Avatar | `avatar` | $10 |
| YouTube thumbnail | `thumb_basic` | $5 |
| YouTube thumbnail 3-pack | `thumb_3pack` | $15 |
| YouTube thumbnail 5-pack | `thumb_5pack` | $20 |
| Gamer Identity Kit | `gamer_kit` | $15 |
| YouTuber Starter Pack | `starter_pack` | $25 |

### Create an order after the user approves the price

First show the user the product and price. Confirm the delivery email with the user.

```bash
curl -s -X POST https://electricpeace.xyz/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{"product_id":"art_qr","customer_email":"buyer@example.com","prompt":"a coffee cup surrounded by orange sunrise light","target_url":"https://example.com/menu"}'
```

MCP equivalent: `create_order` with the same fields. An art QR code needs `prompt` and a destination (`target_url`, or the alternatives listed in the catalog). A GIF or avatar needs `prompt`. A single YouTube thumbnail needs `prompt` and accepts optional `overlay_text` (up to 60 characters).

The response includes `order_id`, `checkout_url` and `status_url`. Give `checkout_url` to the buyer. Do not automatically retry order creation, because each successful request creates a separate order.

### Check order status

```bash
curl -s "https://electricpeace.xyz/api/v1/orders/ORDER_ID"
```

MCP equivalent: `get_order_status` with `order_id`. The status is `awaiting_payment`, `paid_processing`, `fulfilled`, or `expired`. Finished files are emailed to the buyer after payment; the status endpoint does not return the download link. An unpaid checkout link expires after 24 hours.

## Docs

- https://electricpeace.xyz/agents
- https://electricpeace.xyz/llms.txt
- https://electricpeace.xyz/openapi.json
