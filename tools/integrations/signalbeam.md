# SignalBeam Careers Directory

Add a careers link column to a company list before researching target accounts. The directory covers selected Greenhouse, Ashby and Lever boards. A link gives you a place to check. Vacancy counts and current hiring status are unavailable.

## Capabilities

| Interface | Available | Notes |
| --- | --- | --- |
| API | Yes | 1 to 20 public employer domains per request |
| MCP | Yes | Hosted, read-only domain lookup |
| CLI | Yes | Node.js script matches up to 500 domains locally |
| SDK | No | Use an HTTP client |

## Authentication

The REST API and read-only MCP server are free. Both receive the domains you submit and require no credentials. For lists you need to keep private, use the browser or CLI below. Both match locally against the full public directory.

## Look up a public list by API

For a briefing on Stripe, include a second domain outside the directory to check that missing links stay visible. Repeat the `domain` parameter with 1 to 20 bare company domains per request. This example needs Bash, curl and jq.

```bash
set -o pipefail
curl -fsS 'https://hiring.signalbeam.dev/api/links?domain=stripe.com&domain=example.org' |
  jq -e '{
    reviewDate,
    hiringCountsAvailable,
    results: [.results[] | {domain, status, name, boardUrl, provider}]
  }'
```

- Join `results` to your input in order and check each returned domain. Keep the original rows.
- `stripe.com` returns `matched`. Add `boardUrl`, `name` and `provider` to the row. Verify the employer page before citing any role.
- `example.org` returns `unknown`. The three fields are null. Leave the cells blank and flag the company for manual review.
- `reviewDate` dates the directory review. It says nothing about the age of a posting. `hiringCountsAvailable` is false.

See the [API guide](https://hiring.signalbeam.dev/docs#api) and [OpenAPI schema](https://hiring.signalbeam.dev/openapi.json).

## Use an MCP client

Add `https://hiring.signalbeam.dev/mcp` as a Streamable HTTP server without authentication. Call [find_careers_pages](https://hiring.signalbeam.dev/docs#mcp) with the same limit of 20 public domains.

```json
{"domains":["stripe.com","example.org"]}
```

The structured output uses the same fields and order as REST. Keep a failed call separate from a successful response with unknown domains.

## Keep a private list local

Use the [browser matcher](https://hiring.signalbeam.dev/) for up to 500 domains or review the [CLI download and verification steps](https://github.com/danhper/company-hiring-signals). With Node.js 22 or later, run this in the directory containing the verified script.

```bash
printf 'stripe.com\nexample.org\n' | node check-hiring.mjs --links --csv
```

For a private list, feed one bare domain per line on standard input. The script downloads [the full directory](https://hiring.signalbeam.dev/links.json) and matches domains on your machine. The resulting CSV contains the input domains, so keep it private too.
