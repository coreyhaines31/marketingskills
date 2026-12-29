# Sendery

Transactional email and event-triggered workflows with editable templates and translations.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | Send published templates, retrieve email status, register event definitions, and submit application events |
| MCP | ✓ | Hosted OAuth server for template drafts, previews, event definitions, and workflow drafts |
| CLI | - | Use HTTP requests or an MCP client |
| SDK | ✓ | JavaScript/TypeScript, PHP, Go, Python, and Java/Kotlin, with framework integrations |

## Authentication

### Sending and events API

- **Base URL**: `https://sendery.co/api/v1`
- **Type**: Project API key
- **Header**: `Authorization: Bearer $SENDERY_API_KEY`
- **Get a key**: Open the project's **API keys** page in Sendery.
- **Storage**: Set `SENDERY_API_KEY` in the server environment or secret manager. Keep it out of browser code, chat, and source control.

Use a Sandbox key for test sends. Live delivery requires a Live key and live sending enabled for the project. Use a separate sandbox project when testing event-definition changes: definitions are shared within a project, and changing them can affect workflows.

### MCP

- **URL**: `https://sendery.co/mcp`
- **Transport**: Streamable HTTP
- **Authentication**: OAuth browser sign-in; select the project during authorization.
- **Scopes**: `mcp:use` for template drafts, `mcp:events` for event definitions, and `mcp:workflows` for workflow drafts. Approve the scopes needed for the requested work.

MCP authorization is separate from a sending API key. The MCP connection cannot send email, publish templates or workflows, or change the project brand. Event-definition changes take effect immediately; template and workflow edits remain drafts.

## MCP Setup

For Claude Code:

```bash
claude mcp add --transport http sendery https://sendery.co/mcp
```

Run `/mcp` in Claude Code to sign in and select the project.

For Codex:

```bash
codex mcp add sendery --url https://sendery.co/mcp
```

Complete the browser sign-in. Other clients need Streamable HTTP and OAuth support; configure the same server URL.

### Inspect before editing

Call `get_project` with `{}` to confirm the connected project and available features. Then call `list_templates` and, when authorized, `list_event_types` and `list_workflows`. For paginated template and workflow results, pass `next_after` as `after` to continue.

| Task | MCP operations |
|------|----------------|
| Prepare an editable email | `get_template_schema`, `validate_template`, `preview_template`, `save_template_draft` |
| Edit an existing email | `get_template`, then validate, preview, and save using its `expected_revision` |
| Connect application events | `get_event_schema`, `list_event_types`, `define_event_type`, `validate_event` |
| Prepare an email workflow | `get_workflow_schema`, `validate_workflow`, `save_workflow_draft` |
| Edit an existing workflow | `get_workflow`, then validate and save using its `expected_revision` |

### Prepare templates and a workflow

1. Read `get_template_schema` before constructing a draft. Use `validate_template` and `preview_template` with synthetic data, then `save_template_draft` with a stable `source_id` and template key.
2. Read `get_event_schema` and inspect existing definitions before adding an event. Include at least one email field. Updating a definition requires its current `expected_revision`; changing field types or removing fields can stop affected published workflows.
3. Read `get_workflow_schema`. Create the email drafts first, then build the workflow using their template keys. For example, start on an account-created event, wait three days, and send a setup reminder unless a matching setup-completed event arrives.
4. Run `validate_workflow`, then `save_workflow_draft`. Check `ready_to_publish` and `publish_errors`; a valid draft can still need published templates or other setup before publication.
5. Return the email and workflow editor links for review. The user publishes in Sendery. Application events then start active workflows through the API.

Use the same object type and ID for related events, such as `user.signed_up` and `user.setup_completed` for one user. This lets workflow conditions match the correct record. `validate_event` checks synthetic data without recording an event or starting a workflow.

## Common Agent Operations

The examples below assume `SENDERY_API_KEY` is configured locally. Start in a sandbox project and replace the sample recipient and template key with your own test values.

### List event definitions

This is a read-only API check:

```bash
curl --request GET 'https://sendery.co/api/v1/event-types' \
  --header "Authorization: Bearer $SENDERY_API_KEY" \
  --header 'Accept: application/json'
```

### Send a published template

Publish a template with the key `welcome` and variables `name` and `action_url` before using this example. Configure the sender in the project and the subject and body in the template.

```bash
curl --request POST 'https://sendery.co/api/v1/emails' \
  --header "Authorization: Bearer $SENDERY_API_KEY" \
  --header 'Content-Type: application/json' \
  --header 'Accept: application/json' \
  --header 'Idempotency-Key: welcome-user-123-1' \
  --data '{
    "to": "alex@example.com",
    "template": "welcome",
    "data": {
      "name": "Alex",
      "action_url": "https://example.com/start"
    }
  }'
```

A new email returns HTTP `202` with an `id` and `status`. Acceptance does not confirm delivery. A sandbox response also includes a `sandbox_url` for reviewing the email while signed in.

To select a published translation, add `locale`, such as `"locale": "ja"`. Omit it to use the template's default language. Set `version` to a published version number to pin the content; otherwise Sendery uses the latest publication.

### Retrieve email status

Set `SENDERY_EMAIL_ID` to the ID returned by the send request:

```bash
curl --request GET "https://sendery.co/api/v1/emails/$SENDERY_EMAIL_ID" \
  --header "Authorization: Bearer $SENDERY_API_KEY" \
  --header 'Accept: application/json'
```

### Register an application event

Inspect existing event definitions first. This example registers a new signup event; it does not submit a signup or send an email.

```bash
curl --request PUT 'https://sendery.co/api/v1/event-types/user.signed_up' \
  --header "Authorization: Bearer $SENDERY_API_KEY" \
  --header 'Content-Type: application/json' \
  --header 'Accept: application/json' \
  --data '{
    "label": "User signed up",
    "description": "After a user successfully creates an account.",
    "object": {"type": "user", "label": "User"},
    "fields": {
      "email": {
        "label": "Email address",
        "path": "email",
        "type": "email",
        "required": true,
        "example": "alex@example.com"
      },
      "name": {
        "label": "Name",
        "path": "name",
        "type": "text",
        "example": "Alex"
      },
      "action_url": {
        "label": "Setup link",
        "path": "action_url",
        "type": "url",
        "example": "https://example.com/start"
      }
    }
  }'
```

Field paths are relative to event `data`. Register a separate definition for each event your workflow uses. A definition remains unverified until the application submits a valid event.

### Submit an application event

Send the event after the corresponding application action succeeds. With a Live key in a live project, a matching active workflow can send emails; confirm that behavior before submitting production events.

```bash
curl --request POST 'https://sendery.co/api/v1/events' \
  --header "Authorization: Bearer $SENDERY_API_KEY" \
  --header 'Content-Type: application/json' \
  --header 'Accept: application/json' \
  --header 'Idempotency-Key: signup-user-123-1' \
  --data '{
    "name": "user.signed_up",
    "object": {"type": "user", "id": "123"},
    "data": {
      "email": "alex@example.com",
      "name": "Alex",
      "action_url": "https://example.com/start"
    },
    "language": "en"
  }'
```

HTTP `202` confirms acceptance. `matched_workflows` reports the number of flows started. Set `SENDERY_EVENT_ID` to the returned ID to inspect progress:

```bash
curl --request GET "https://sendery.co/api/v1/events/$SENDERY_EVENT_ID" \
  --header "Authorization: Bearer $SENDERY_API_KEY" \
  --header 'Accept: application/json'
```

Event requests use `language`; direct email requests use `locale`. Delayed emails use the original event data, so include only the fields the workflow needs.

## Limits and Retries

- Direct email requests accept one recipient and a published template. Raw HTML, a per-request subject or sender, CC/BCC, and recipient arrays are not supported.
- Sending and email-status requests share a limit of 120 requests per minute per project across its keys, with an additional 600 requests per minute per IP limit.
- Keep the same idempotency key and complete payload when retrying an email or event. Choose a new key for each new action. Reusing a key with a changed payload returns `409 idempotency_conflict`.
- For `429 rate_limited`, honor `Retry-After`. Fix authentication, validation, or billing errors before retrying. `429 email_capacity_exceeded` requires available email capacity, not repeated requests.
- MCP operates on drafts and event definitions; use the sending API for email receipts and the events API for workflow-run progress.

## When to Use

- Prepare transactional email templates that a team can edit and translate in a visual editor.
- Send published templates from application code while keeping copy and layout in Sendery.
- Build onboarding reminders, order notifications, or booking follow-ups from application events, waits, and conditions.
- Let an agent prepare and preview email and workflow drafts, with publication reviewed in Sendery.

## Relevant Skills

- emails
- onboarding

## Documentation

- [Quickstart](https://sendery.co/en/docs/quickstart)
- [Authentication](https://sendery.co/en/docs/authentication)
- [Send an email](https://sendery.co/en/docs/send-email)
- [MCP clients](https://sendery.co/en/docs/mcp-clients)
- [Sending and events OpenAPI specification](https://sendery.co/docs/openapi.json)
- [Management OpenAPI specification](https://sendery.co/developer-tools/management-openapi.json)
- [Register event definitions](https://sendery.co/en/docs/register-event-definitions)
- [Send application events](https://sendery.co/en/docs/send-events)
- [Build a workflow](https://sendery.co/en/docs/build-workflow)
- [Errors and rate limits](https://sendery.co/en/docs/errors)
