# TellTheAI

Free directory listings for businesses and products with a public website. An agent can prepare a draft in one HTTP request and hand the owner a link to review it.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | `POST /api/agent/listings` prepares a private listing draft |
| MCP | ✓ | Hosted Streamable HTTP at `https://telltheai.com/mcp` |
| CLI | - | Use the HTTP API with curl |
| SDK | - | Use a standard HTTP client |

## Authentication

Draft preparation over HTTP needs no account, API key, or MCP connection. The business owner signs in on TellTheAI to review and save the draft. Saving sends the listing for moderation.

## Prepare a draft over HTTP

1. Confirm this directory fits the product and get approval to prepare its draft. Use public product facts confirmed by the owner or supported by the live website. Check the submission tracker for an existing draft first.
2. Save the approved details as `listing.json` using the fields below. The example uses a reserved domain. Replace the sample values with public facts for the actual product.

```json
{
  "businessName": "Example Studio",
  "title": "Project feedback for design teams",
  "description": "Share design drafts and collect comments in one workspace.",
  "category": "software",
  "websiteUrl": "https://example.com"
}
```

3. Make one request.

```bash
curl -sS --request POST 'https://telltheai.com/api/agent/listings' \
  --header 'Content-Type: application/json' \
  --data-binary @listing.json
```

4. On HTTP 201 with `status: "ready"`, share `confirmUrl` privately with the owner and flag any `alreadyListed` matches. The link expires in seven days. Record `needs_human` until the owner signs in, reviews the draft and saves it. Keep the tokenized link in the owner handoff and record only the status in shared trackers. The owner can follow moderation in their dashboard.
5. On HTTP 400 with `status: "needs_changes"`, use the `problems` field to fix the draft. On HTTP 429, follow `Retry-After`. If shell access is unavailable, the owner can start from the [listing form](https://telltheai.com/create).

Approved entries can appear on the directory website and in searches made with its MCP connector. Record a listing as published after verifying its public page.

## Official documentation

- [Launch guide with the API fields, categories, and examples](https://telltheai.com/launch#draft-api)
- [Developer and MCP reference](https://telltheai.com/developers)
- [Directory submission workflow and alternatives](../../skills/directory-submissions/SKILL.md)
