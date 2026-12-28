# Klaviyo

E-commerce email and SMS marketing platform with profiles, flows, campaigns, segments, and event tracking.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST API with JSON:API spec, revision-versioned |
| MCP | ✓ | Official remote server at `mcp.klaviyo.com` ([docs](https://developers.klaviyo.com/en/docs/klaviyo_mcp_server)), checked 2026-10-27 |
| CLI | ✓ | [klaviyo.js](../clis/klaviyo.js) |
| SDK | ✓ | Python, Node.js, Ruby, PHP, Java, C# |

## Authentication

- **Type**: Private API Key
- **Header**: `Authorization: Klaviyo-API-Key {private_api_key}`
- **Revision Header**: `revision: 2026-07-15` (required on all requests)
- **Env vars**: `KLAVIYO_API_KEY`; optional `KLAVIYO_REVISION` (YYYY-MM-DD, CLI default `2026-07-15`)
- **Revision lifetime**: Klaviyo [retires a revision](https://developers.klaviyo.com/en/docs/api_versioning_and_deprecation_policy) two years after its release, then answers with the next oldest one, so responses can change without warning. It advises moving to a newer revision every 12 to 18 months. `2026-10-15` replaces the shape of campaign requests and responses: read the [changelog](https://developers.klaviyo.com/en/docs/changelog_) before using it with campaigns.
- **Get key**: Account Settings > API Keys at https://www.klaviyo.com/settings/account/api-keys
- **Note**: Private keys are prefixed with `pk_`; public keys (6-char site ID) are for client-side only

## Common Agent Operations

### List profiles

```bash
GET https://a.klaviyo.com/api/profiles/?page[size]=20

# Filter by email
GET https://a.klaviyo.com/api/profiles/?filter=equals(email,"user@example.com")
```

### Create profile

```bash
POST https://a.klaviyo.com/api/profiles/

{
  "data": {
    "type": "profile",
    "attributes": {
      "email": "user@example.com",
      "first_name": "Jane",
      "last_name": "Doe",
      "phone_number": "+15551234567"
    }
  }
}
```

### Update profile

```bash
PATCH https://a.klaviyo.com/api/profiles/{profileId}/

{
  "data": {
    "type": "profile",
    "id": "{profileId}",
    "attributes": {
      "first_name": "Updated Name"
    }
  }
}
```

### List all lists

```bash
GET https://a.klaviyo.com/api/lists/
```

### Create list

```bash
POST https://a.klaviyo.com/api/lists/

{
  "data": {
    "type": "list",
    "attributes": {
      "name": "Newsletter Subscribers"
    }
  }
}
```

### Add profiles to list

```bash
POST https://a.klaviyo.com/api/lists/{listId}/relationships/profiles/

{
  "data": [
    { "type": "profile", "id": "{profileId1}" },
    { "type": "profile", "id": "{profileId2}" }
  ]
}
```

### Track event

The monetary event `value` belongs in `data.attributes`, alongside `properties`. Custom event properties do not set the metric's monetary value. See the [Create Event API](https://developers.klaviyo.com/en/reference/create_event).

```bash
POST https://a.klaviyo.com/api/events/

{
  "data": {
    "type": "event",
    "attributes": {
      "metric": {
        "data": {
          "type": "metric",
          "attributes": { "name": "Placed Order" }
        }
      },
      "profile": {
        "data": {
          "type": "profile",
          "attributes": { "email": "user@example.com" }
        }
      },
      "value": 99.99,
      "properties": {
        "items": ["Product A"]
      },
      "time": "2025-01-15T10:00:00Z"
    }
  }
}
```

### List campaigns

```bash
GET https://a.klaviyo.com/api/campaigns/?filter=equals(messages.channel,"email")
```

### List flows

```bash
GET https://a.klaviyo.com/api/flows/
```

### Update flow status

```bash
PATCH https://a.klaviyo.com/api/flows/{flowId}/

{
  "data": {
    "type": "flow",
    "id": "{flowId}",
    "attributes": {
      "status": "live"
    }
  }
}
```

### List metrics

```bash
GET https://a.klaviyo.com/api/metrics/
```

### List segments

```bash
GET https://a.klaviyo.com/api/segments/
```

## API Pattern

Klaviyo uses the JSON:API specification. All request/response bodies use `{ "data": { "type": "...", "attributes": {...} } }` format. Relationships are managed via `/relationships/` sub-endpoints. The `revision` header is required on every request and determines API behavior version.

## Key Metrics

### Profile Fields
- `email` - Email address
- `phone_number` - Phone for SMS
- `first_name`, `last_name` - Name fields
- `properties` - Custom properties object
- `subscriptions` - Email/SMS subscription status

### Event Fields
- `metric` - The metric/event name
- `properties` - Custom event properties
- `time` - Event timestamp
- `value` - Monetary value (for revenue tracking)

### Campaign/Flow Metrics
- `send_count` - Number of sends
- `open_rate` - Open percentage
- `click_rate` - Click percentage
- `revenue` - Attributed revenue

## Parameters

### Common Query Parameters
- `page[size]` - Results per page. Maximum: 1,000 for events, 100 for profiles and campaigns, 50 for flows, 10 for lists, segments and templates. Metrics don't accept it
- `page[cursor]` - Cursor for pagination
- `filter` - Filter expressions (e.g., `equals(email,"user@example.com")`)
- `sort` - Sort field (prefix `-` for descending)
- `include` - Include related resources
- `fields[resource]` - Sparse fieldsets

## When to Use

- E-commerce email/SMS marketing automation
- Syncing customer profiles from external systems
- Tracking purchase events and customer behavior
- Managing email flows and drip campaigns
- Segmenting audiences for targeted campaigns
- Reporting on campaign and flow performance

## Rate Limits

- Each endpoint has a burst limit (per second) and a steady limit (per minute), counted per account:

| Endpoints | Burst | Steady |
|-----------|-------|--------|
| List or create events | 350/s | 3,500/min |
| Read profiles, lists, segments, templates | 75/s | 750/min |
| Read campaigns, metrics, a single event | 10/s | 150/min |
| Read flows | 3/s | 60/min |

- Rate limit headers: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`
- A `429` response has a `Retry-After` header instead, in seconds
- Some write endpoints have lower limits, and creating lists or segments also has a daily limit

## Relevant Skills

- emails
- ecommerce-email
- lifecycle-marketing
- customer-segmentation

## Structured event properties

For product arrays and typed event fields, use a JSON object instead of the
flat `--property key:value,key:value` shorthand:

```bash
node tools/clis/klaviyo.js events create --metric "Placed Order" --email buyer@example.com \
  --properties '{"items":[{"SKU":"sku-1","quantity":2}],"VIP":true}' --value 42.50 --dry-run
```

`--properties` preserves JSON types and nested values; it cannot be combined
with `--property`. API acceptance and eligibility for segmentation are
separate: Klaviyo excludes some values (such as zero, null and empty strings)
from segmentation. See the official
[Create Event API](https://developers.klaviyo.com/en/reference/create_event).
