# Privytics

Hosted web and product analytics that sets no cookies, with an MCP server that can read reports, create projects and dashboards, and return install code.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | Track API, Insights API (traffic, pages, referrers, UTM, funnels, retention), Export API |
| MCP | ✓ | Official remote server with OAuth sign-in ([docs](https://privytics.com/docs/mcp)), checked 2026-12-28 |
| CLI | - | Not available |
| SDK | ✓ | Uses the open-source OpenPanel SDKs: script tag, React, Next.js, Vue, Nuxt, Astro, React Native, Node, Python and others |

## Authentication

**MCP**: OAuth in the browser. No key to copy. Scripts and clients without a browser use `Authorization: Bearer {base64(client_id:client_secret)}` with a `read` or `root` client; `create_project` needs the OAuth sign-in.

**API**: client id and secret, created in the dashboard. Keep the secret in an environment variable.

- `openpanel-client-id: {client_id}`
- `openpanel-client-secret: {client_secret}`

A `write` client sends events, a `read` client queries one project, a `root` client covers the workspace.

## MCP Setup

```bash
claude mcp add --transport http privytics https://api.privytics.com/mcp
```

Then run `/mcp`, choose **privytics** and sign in. For clients that use a JSON config:

```json
{
  "mcpServers": {
    "privytics": { "url": "https://api.privytics.com/mcp" }
  }
}
```

## Common Agent Operations

### Set up tracking in a new site (MCP)

1. `create_project` with the site name and URL
2. `get_install_snippet` with the framework, then add the code to the repository
3. `check_events` to confirm that events arrive

The project accepts browser events from its own domain and from localhost. Add preview or staging URLs in the project settings.

### Answer a marketing question (MCP)

| Question | Tool |
|----------|------|
| Which channels bring visitors? | `get_top_referrers` |
| Which pages do people see before signing up? | `get_page_conversions` |
| Where do people drop off? | `get_funnel` |
| Which pages do people land on and leave from? | `get_entry_exit_pages` |
| What events exist before I query them? | `list_event_names` |

### Track a conversion

```bash
POST https://api.privytics.com/track

{
  "type": "track",
  "payload": {
    "name": "signup_completed",
    "profileId": "user_123",
    "properties": { "plan": "pro" }
  }
}
```

To see sign-ups in session funnels and in `get_page_conversions`, track them in the browser, before calling `identify`. A server event joins a visit only if that browser has already sent an event with the same `profileId`, and pages seen anonymously do not count for a conversion sent with a `profileId`.

### Traffic overview

```bash
GET https://api.privytics.com/insights/{project_id}/overview?range=30d
```

### Traffic by source and campaign

```bash
GET https://api.privytics.com/insights/{project_id}/traffic/referrers?range=30d
GET https://api.privytics.com/insights/{project_id}/utm_campaign?range=30d
```

### Funnel

```bash
GET https://api.privytics.com/insights/{project_id}/funnel?range=30d&steps=screen_view&steps=signup_started&steps=signup_completed
```

### Export raw events

```bash
GET https://api.privytics.com/export/events?projectId={project_id}&event=signup_completed&limit=100
```

## Web SDK

```javascript
import { OpenPanel } from '@openpanel/web';

const op = new OpenPanel({
  clientId: 'YOUR_CLIENT_ID',
  apiUrl: 'https://api.privytics.com',
  trackScreenViews: true,
});

op.track('signup_started', { source: 'pricing' });
```

Always set `apiUrl`: the SDK default is a different service.

## Limits

- Anonymous visitors get a new id every day, so retention and cohorts need identified users.
- The free plan has one project and 10,000 events a month. Over the limit, new events pause.

## When to Use

- Adding analytics to a site from a coding agent and checking that it works
- Traffic, source and funnel questions without analytics cookies

## Relevant Skills

- analytics
- cro

## Docs

- [Getting started](https://privytics.com/docs)
- [MCP server](https://privytics.com/docs/mcp)
- [Export API](https://openpanel.dev/docs/api/export) and [Insights API](https://openpanel.dev/docs/api/insights): the OpenPanel reference; use `https://api.privytics.com` as the host
