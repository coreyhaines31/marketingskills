# Lead Scorer

Lead Scorer lets an agent qualify contacts in a CRM list against the scoring criteria for a particular product. Contacts at the same company can share a company score while retaining their own individual scores.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | - | The interface documented here is the hosted MCP server. |
| MCP | ✓ | Streamable HTTP with OAuth 2.1. |
| CLI | - | The setup command below uses the Claude Code CLI. |
| SDK | - | An MCP client can call the tools directly. |

## Authentication

Register the server with Claude Code:

```bash
claude mcp add --transport http --scope user lead-scorer https://mcp.lead-scorer.com/mcp
```

Open `/mcp`, select `lead-scorer` and choose **Authenticate**. Sign in to the Lead Scorer account that owns the list and review the requested access.

## Common operations

### Preview which contacts need a score

1. Call `list_products` with `{}` and pick the product whose active scoring criteria you want to use.
2. Call `get_lead_lists` with `{}` and select the list to review.
3. Call `get_leads_pending_scoring` with the IDs from the first two calls. The following example reads up to five pending contacts and the applicable rubric. Replace both example IDs with the ones returned for your account.

```json
{"product_id": 12, "list_id": 34, "limit": 5}
```

### Save a score after review

`submit_lead_score` writes to the CRM. For a contact at a company being scored for this product for the first time, send both a person score and a company score. Both use integers from 1 to 10 and explanations in English. The example uses fictional IDs and evidence. Substitute the selected lead, product and actual evidence from the review.

```json
{
  "product_id": 12,
  "lead_id": 56,
  "score": 8,
  "score_explanation": "The contact leads the operations team named in the buyer criteria.",
  "company_score": 6,
  "company_score_explanation": "The company is in the target industry. Its headcount is unconfirmed."
}
```

For another contact at the same company and for the same product, submit the new person score and explanation. Lead Scorer reuses the saved company score. If the response asks for a new company score after a rubric change, reassess the company against the current criteria.

## Official documentation

- [MCP tools and authentication](https://lead-scorer.com/docs/mcp)
- [Setup instructions by client](https://lead-scorer.com/mcp-server)
