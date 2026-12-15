# SignalBeam Hiring Signals

Check a list of company domains for open roles before prioritizing accounts in a CRM.

## Capabilities

| Interface | Available | Notes |
| --- | --- | --- |
| REST API | Yes | JSON by employer domain and title |
| MCP | Yes | Hosted, read-only Streamable HTTP |
| CLI | Yes | Optional [Node.js lookup](https://github.com/danhper/company-hiring-signals) for up to ten domains |
| SDK | No | Use an HTTP client |

## Authentication

The public API and MCP server need no key. Both receive the domains and title you submit. For a confidential list, download the [public SDR counts](https://hiring.signalbeam.dev/sdr-hiring.csv) and join locally on `domain`. The CSV covers a fixed sales development role definition.

## Check a target account

For a sales enablement product, check whether a target employer is hiring sales development representatives. This Bash example uses curl and jq.

```bash
set -o pipefail
curl -fsSG 'https://hiring.signalbeam.dev/api/company' \
  --data-urlencode 'domain=attio.com' \
  --data-urlencode 'title=sales development representative' |
  jq -e '{domain, status, checkedAt, matchingJobs, examples: [.examples[]? | {title, url}]}'
```

Use a bare domain. The title filter matches literal text anywhere in the title. Check the [directory](https://hiring.signalbeam.dev/api/coverage) for coverage across Greenhouse, Ashby and Lever.

## Review a list with MCP

Add `https://hiring.signalbeam.dev/mcp` to a Streamable HTTP client. For example, in Claude Code run the following command.

```bash
claude mcp add --transport http signalbeam-hiring https://hiring.signalbeam.dev/mcp
```

Call `list_employers` with `{"domains":["attio.com","linear.app","example.com"]}` to see board coverage. For each covered domain call `get_company_hiring` with the same title filter.

```json
{"domain":"linear.app","title":"sales development representative"}
```

Keep the last check time, count and a sample posting link beside each domain.

- With `status: "matched"`, use `matchingJobs` for the full count, including zero. The response shows at most three examples.
- For `not_indexed`, `unavailable` or a failed request, leave the count blank. Check the employer's careers page directly.
- Confirm the opening at its source. Hiring alone does not establish budget or purchase intent.

If you already use the standalone CLI, run `node check-hiring.mjs attio.com linear.app --title 'sales development representative' --csv` from its repository to export both counts.

[API reference](https://hiring.signalbeam.dev/docs#company) · [MCP setup](https://hiring.signalbeam.dev/docs#mcp)
