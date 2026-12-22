# LogBrew

[LogBrew](https://logbrew.co) records product analytics, errors, logs, and traces in the same project.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | JSON REST API at `https://api.logbrew.co` |
| MCP | ✓ | Remote HTTP at `https://logbrew.co/mcp` with OAuth |
| CLI | ✓ | Open-source `logbrew` CLI with `--json` output |
| SDK | ✓ | Browser, Node.js, and [other runtimes](https://docs.logbrew.co/guides/sdk-ingestion) |

## Authentication

- REST reads use an account access token in `LOGBREW_ACCOUNT_BEARER`.
- CLI reads use `logbrew login --device` or `LOGBREW_TOKEN` with an account token or project read key.
- Keep read credentials in the shell or a secret manager. The browser uses a separate, send-only ingest key.

## MCP setup

For Claude Code 2.1.300 or later, add the server and start sign-in.

```bash
claude mcp add --transport http logbrew https://logbrew.co/mcp
claude mcp login logbrew
```

For Codex, run these commands.

```bash
codex mcp add logbrew --url https://logbrew.co/mcp
codex mcp login logbrew
```

In Cursor, add the server in `~/.cursor/mcp.json` and start sign-in from the MCP settings.

```json
{ "mcpServers": { "logbrew": { "url": "https://logbrew.co/mcp" } } }
```

Sign in to LogBrew in the browser, verify the client name, select the project to read, and choose **Approve**. Leave write access off for analytics. Back in the client, call `projects_list` to check access and `analytics_overview` to find event names. Use `analytics_funnel`, `analytics_retention`, or `analytics_paths` for the corresponding reports.

## Capture page views and product events

Create a `browser` ingest key for your project and export it before starting Vite. Run these commands from the app directory after signing in with `logbrew login --device`. Use a new filename if the key file already exists.

```bash
install -d -m 700 "$HOME/.logbrew"
logbrew projects keys create "<project_id>" --kind browser \
  --ingest-key-file "$HOME/.logbrew/marketing-site.browser"
export VITE_LOGBREW_CLIENT_KEY="$(tr -d '\r\n' < "$HOME/.logbrew/marketing-site.browser")"
npm install @logbrew/sdk@0.1.59 @logbrew/browser@0.1.33
```

Vite exposes `VITE_` variables in the browser bundle. Use only the browser ingest key here. Restart the dev server or rebuild after changing it.

Save this file as `src/telemetry.ts`. Add `import "./telemetry";` to the browser entry point, such as `src/main.ts`, before the app renders.

```ts
import {
  installLogBrewBrowser,
  installLogBrewBrowserNavigationInstrumentation
} from "@logbrew/browser";
import { createProductActionAttributes } from "@logbrew/sdk";

const logbrew = installLogBrewBrowser({
  clientKey: import.meta.env.VITE_LOGBREW_CLIENT_KEY,
  service: "marketing-site",
  environment: "production",
  release: "marketing-site@1.0.0"
});

installLogBrewBrowserNavigationInstrumentation(logbrew);

export function recordProductEvent(
  name: "signup_completed" | "report_opened",
  routeTemplate: "/signup" | "/reports/:id",
  userId: string
) {
  logbrew.client.action(crypto.randomUUID(), new Date().toISOString(), {
    ...createProductActionAttributes({ name, routeTemplate }),
    context: { schemaVersion: 1, subject: { kind: "user", id: userId } }
  });
}
```

The installer records the initial page view. The navigation helper records later path changes for apps that use the History API. If your app loads a new document for each page, omit the navigation helper.

Call `recordProductEvent("signup_completed", "/signup", userId)` after signup succeeds and `recordProductEvent("report_opened", "/reports/:id", userId)` when a signed-in user opens a report. The helper marks both as `interaction` events. Use the same stable, opaque account user ID on both events, even across browser sessions. Use IDs assigned by the app and keep email addresses and other personal data out of the payload. The browser SDK supplies the tab session ID used by the funnel.

The browser SDK can capture landing attribution from campaign parameters and the referring domain. For a source split, use a test landing URL such as `/pricing?utm_source=newsletter` and complete signup in the same tab. Direct visits and events without the requested source property can appear in a group with no value.

## Common agent operations

Install the CLI with `brew install LogBrewCo/tap/logbrew` or `npm install -g logbrew-cli`. Replace `<project_id>` and use a date range that contains your test events. Use the same timestamps in both funnel examples and in the issues query.

### Check the captured names

```bash
logbrew analytics overview --project "<project_id>" --service marketing-site \
  --since 2026-12-01T00:00:00Z --until 2026-12-08T00:00:00Z --json
```

Check `classified_activity.top_events` for the exact names and kinds, such as `/pricing` with `page_view` and `signup_completed` with `interaction`.

### Signup funnel by traffic source

```bash
logbrew analytics funnel --project "<project_id>" --service marketing-site \
  --since 2026-12-01T00:00:00Z --until 2026-12-08T00:00:00Z \
  --unit session --conversion-window 1h \
  --step page-view /pricing --step interaction signup_completed \
  --breakdown tag.utm_source --json
```

The funnel counts signups within one hour of the pricing view in the same session. Each session goes under its first captured `tag.utm_source` value.

### Do users return after signup?

```bash
logbrew analytics retention --project "<project_id>" --service marketing-site \
  --since 30d --start-kind interaction --start-event signup_completed \
  --return-kind interaction --return-event report_opened --json
```

### What visitors do after the pricing page

```bash
logbrew analytics paths following --project "<project_id>" --service marketing-site \
  --since 24h --anchor-kind page-view --anchor-event /pricing --json
```

### Unresolved issues in the funnel's time range

```bash
logbrew read issues --project "<project_id>" --service marketing-site \
  --since 2026-12-01T00:00:00Z --until 2026-12-08T00:00:00Z \
  --status unresolved --json
```

Use the shared project, service, and time window to find issues worth investigating. If a funnel example includes a trace ID, inspect that trace for evidence from the same request or journey. Treat timing alone as a lead.

### The same funnel over REST

```bash
curl -X POST "https://api.logbrew.co/api/telemetry/analytics/funnel" \
  -H "Authorization: Bearer $LOGBREW_ACCOUNT_BEARER" \
  -H "Content-Type: application/json" \
  -d '{
    "project_id": "<project_id>",
    "service_name": "marketing-site",
    "since": "2026-12-01T00:00:00Z",
    "until": "2026-12-08T00:00:00Z",
    "analysis_unit": "session",
    "conversion_window_seconds": 3600,
    "response_version": 2,
    "breakdown_property": "tag.utm_source",
    "steps": [
      { "kind": "page_view", "event_name": "/pricing" },
      { "kind": "interaction", "event_name": "signup_completed" }
    ]
  }'
```

## Docs

- [Product analytics](https://docs.logbrew.co/concepts/product-analytics)
- [Browser SDK](https://docs.logbrew.co/guides/browser)
- [Product events](https://docs.logbrew.co/guides/product-events)
- [MCP server](https://docs.logbrew.co/guides/mcp)
- [CLI setup](https://docs.logbrew.co/guides/cli)
- [Analytics responses](https://docs.logbrew.co/reference/analytics-responses)

## Other ways to get this data

- [GA4](ga4.md) and [Plausible](plausible.md) for web traffic and conversions.
- [PostHog](posthog.md), [Mixpanel](mixpanel.md), and [Amplitude](amplitude.md) for funnels, cohorts, and retention.

## Relevant skills

- analytics
- attribution
