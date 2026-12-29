# Verdo

Team decisions with options, a deadline and a recorded outcome. An agent proposes the decision (which ad set goes live, does this campaign get the budget), people vote or an approver answers, and the agent reads the result back before it acts. Agents can't approve, vote on or close a decision.

Facts below were checked on 2026-12-29 against the hosted MCP server and [verdo.ink/openapi.yaml](https://verdo.ink/openapi.yaml).

**Data sent:** the question, the options and any description go to Verdo's servers. Leave out customer data the voters don't need.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST at `https://verdo.ink/api`, Bearer key. [OpenAPI spec](https://verdo.ink/openapi.yaml) |
| MCP | ✓ | Remote, Streamable HTTP: `https://verdo.ink/api/mcp` (OAuth sign-in). Local server with an API key: `npx -y verdo-mcp` |
| CLI | - | |
| SDK | - | |

## Authentication

- **MCP (interactive):** OAuth. The user approves access to one workspace on first use.
- **API key (scheduled runs):** `Authorization: Bearer $VERDO_API_KEY`. Create it in Verdo under Settings, then API keys. Creating, editing and cancelling need a full-access key. Keep it in an env var or a secret manager, never in the repo.
- **Cost:** paid, per workspace. Pro is $49/month with 50 agent-created decisions a day, Business is $149/month with 500. 7-day trial, no free tier.

```bash
# Claude Code
claude mcp add --transport http verdo "https://verdo.ink/api/mcp"
```

Other clients take the same URL in their MCP settings:

```json
{ "mcpServers": { "verdo": { "url": "https://verdo.ink/api/mcp" } } }
```

## Common Agent Operations

### Propose a decision

```bash
curl -s "https://verdo.ink/api/zapier/decisions" \
  -H "Authorization: Bearer $VERDO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Which ad set goes live on Meta on 12 January?",
    "options": ["Launch set A", "Launch set B", "None of these, revise"],
    "deadline_hours": 24,
    "idempotency_key": "meta-january-launch-v1",
    "source_agent": "ad-launch-agent"
  }'
```

Returns `201` with `id` and `url` (the dashboard link). MCP tool: `create_decision`, same fields.

| Field | Required | Notes |
|-------|----------|-------|
| `title` | yes | The question, up to 140 characters |
| `options` | yes | 2 to 10 plain strings. Include a way to say no |
| `deadline_hours` | no | 1 to 720, default 48. The clock starts at creation |
| `method` | no | `single_choice` (default), `ranked_choice`, `approval`, `dot` |
| `authority_mode` | no | `majority` (default) or `consensus` |
| `tags` | no | A routing rule set up in Verdo can match a tag and notify its approver |
| `idempotency_key` | no | A retry with the same key returns the same decision |
| `source_agent` | no | A name for the agent, kept on the record |

Creating a decision invites nobody unless a routing rule matches. Give the dashboard link to the person who owns the decision, and they share the voter link. Send ad previews with that voter link: a `description` added with `edit_decision` shows on the owner's dashboard, not to voters.

### Read the outcome

```bash
curl -s "https://verdo.ink/api/zapier/decisions/$DECISION_ID" \
  -H "Authorization: Bearer $VERDO_API_KEY"
```

MCP tool: `check_decision`.

| `status` | Action |
|----------|--------|
| `active` | Wait. A lead in the votes is not an outcome |
| `decided` | Do what `outcome_option_label` says, and only that |
| `rejected`, `stalled`, `cancelled` | Do not launch, spend or send |

### Get a webhook instead of polling

```bash
curl -s "https://verdo.ink/api/v1/webhooks/subscribe" \
  -H "Authorization: Bearer $VERDO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "url": "https://your-server.example/webhook", "event_type": "decision.settled" }'
```

The response shows `signing_secret` once. Verify `X-Verdo-Signature` (`sha256=` plus the hex HMAC-SHA256 of `<X-Verdo-Timestamp>.<raw body>`) before trusting a delivery. Other events: `decision.rejected`, `decision.cancelled`, `decision.expired`, `decision.escalated`.

### Look up a past decision

```bash
curl -s "https://verdo.ink/api/zapier/decisions/precedent?query=landing+page" \
  -H "Authorization: Bearer $VERDO_API_KEY"
```

MCP tool: `search_decisions`. Past outcomes are records, not permission to repeat the action.

## Errors

Errors return `error` (a stable code) and `message` (what to do). A `429` can include `retry_after_seconds`. `draft_only_key` means the key can't create, edit or cancel.

## Doing it yourself

One approver and a low-stakes change don't need a tool. Post the options in Slack or email, ask for a reply that names the option, and save the link to that reply with the campaign. Agree beforehand that no reply means no launch. A dedicated tool helps when several people decide, when a deadline has to close the question, or when a scheduled agent needs a result it can read.

## Tradeoffs

- **Paid, no free tier.** For occasional approvals, the Slack or email route above costs nothing.
- **A person still has to share the link** unless a routing rule is set up first.
- **Not a proofing tool.** Voters can't comment on or mark up the creative in Verdo.
- **It records the answer, it doesn't enforce it.** Your agent or workflow has to check the outcome before acting.

## How it fits the skills

- **ads** and **ad-creative:** get a person to pick the set before a campaign is switched on or a budget goes up.
- **launch:** record go or no-go against a deadline.
- Alternatives for the same job: a Slack or email reply, as above; the approval step in your ad or social tool, if it has one ([adkit](adkit.md) saves changes as drafts, [publora](publora.md) drafts posts); or an approval step in [zapier](zapier.md).

## Links

- Site: https://verdo.ink/agents
- API reference: https://verdo.ink/docs/api
- npm: https://www.npmjs.com/package/verdo-mcp
- Privacy: https://verdo.ink/privacy
