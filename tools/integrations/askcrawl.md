# AskCrawl

API and MCP server that puts a prompt to an AI assistant's website, mobile app or official API and returns the answer with its sources. It covers ChatGPT, Gemini, Perplexity, Claude, Copilot, Grok, Meta AI, Google AI Overviews and AI Mode, and the assistants used in mainland China: Doubao, DeepSeek, Qwen, Yuanbao, Kimi and ERNIE.

Each surface is a separate engine ID (`deepseek.app`, `deepseek.web` and `deepseek.api` are three engines) with its own price per answer. Requests run as jobs: submit, wait, read.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.askcrawl.com/v1`. [Reference](https://www.askcrawl.com/docs/api/) |
| MCP | ✓ | Hosted, `https://api.askcrawl.com/mcp` (Streamable HTTP), OAuth or API key |
| CLI | ✓ | `askcrawl`, in the npm and PyPI packages of the same name |
| SDK | ✓ | `npm install askcrawl`, `pip install askcrawl` |

## Authentication

- **Type**: Bearer token
- **Header**: `Authorization: Bearer $ASKCRAWL_API_KEY`
- **Get key**: [console](https://www.askcrawl.com/console/keys/)
- **Without an account**: `GET /v1/catalog` needs no key. The public demo key `ac_DEMO-public-samples-no-charge` returns one saved answer per engine in the live format, whatever prompt you send. Use it to build a parser, not to measure anything.

## Common Agent Operations

### List engines, prices and supported countries

```bash
curl -s https://api.askcrawl.com/v1/catalog |
  jq -r '.data.engines[] | select(.status == "open") | "\(.id)  \(.name.en)  \(.surface)"'
```

### Get the maximum cost (free)

```bash
curl -s https://api.askcrawl.com/v1/answers/quote \
  -H "Authorization: Bearer $ASKCRAWL_API_KEY" -H "Content-Type: application/json" \
  -d '{"prompts": ["What is the best CRM for a small agency?"],
       "engines": ["chatgpt.web", "doubao.app"], "samples": 2}' |
  jq '.data.item | {answers, max_charge}'
```

### Submit a job

```bash
curl -s https://api.askcrawl.com/v1/answers \
  -H "Authorization: Bearer $ASKCRAWL_API_KEY" -H "Content-Type: application/json" \
  -H "X-Max-Price: 0.05" -H "Idempotency-Key: crm-week-01" \
  -d '{"prompts": ["What is the best CRM for a small agency?"],
       "engines": ["chatgpt.web", "doubao.app"], "samples": 2}' |
  jq -r '.data.item.id'
```

- `X-Max-Price` refuses the job if it could cost more. Nothing runs and nothing is charged.
- Reusing an `Idempotency-Key` returns the first job instead of creating another.
- `country` (for example `"US"`) applies to engines that support it. The catalog lists the countries per engine.

### Wait, then read the answers

```bash
curl -s "https://api.askcrawl.com/v1/jobs/$JOB_ID" \
  -H "Authorization: Bearer $ASKCRAWL_API_KEY" | jq '.data.item | {status, counts, charged, retry_after_seconds}'

curl -s "https://api.askcrawl.com/v1/answers?job_id=$JOB_ID" \
  -H "Authorization: Bearer $ASKCRAWL_API_KEY" |
  jq '.data.items[] | {engine, status, text, search_queries, citations: [.citations[]? | {url, cited}]}'
```

Poll at `retry_after_seconds`, which is `null` once the job has ended. ChatGPT usually takes under a minute; the apps in China can take several. Answers are paged: while `page.next_cursor` is not `null`, send it back as `cursor`.

How to count the result:

- `status` is `answered`, `no_answer` (the page loaded and showed no AI answer), `refused` or `failed`. Keep `failed` out of every denominator: nothing was collected.
- `cited` is `true` when the answer used the source, `false` when the engine only found it while searching, and `null` when the surface does not show the difference. Count only `true` as a citation.
- A `null` field means unknown or not offered by that engine. An empty list means there were none this time.

### Mention and citation rates with intervals (free)

```bash
curl -s https://api.askcrawl.com/v1/reports/visibility \
  -H "Authorization: Bearer $ASKCRAWL_API_KEY" -H "Content-Type: application/json" \
  -d "{\"job_ids\": [\"$JOB_ID\"], \"brand\": \"HubSpot\", \"domains\": [\"hubspot.com\"], \"competitors\": [\"Pipedrive\"]}" |
  jq '.data.item.rows[] | {engine, status_counts, mention_rate, citation_rate}'
```

Rows are kept apart by engine and capture conditions, with a 95% interval for each rate.

## MCP

```bash
claude mcp add --transport http askcrawl https://api.askcrawl.com/mcp
```

Run `/mcp` in a session to sign in with OAuth, or send the API key as a Bearer header. `find` and `describe` work without signing in. `ask` submits a job, and with `quote_only: true` it returns the cost only. `job`, `answer` and `report` read results at no charge.

## Cost and Limits

- Priced per answer in US dollars from a prepaid balance: $0.0018 for `chatgpt.web`, $0.0032 for `perplexity.web`, $0.0191 for `doubao.app`, $0.0221 for `deepseek.app`. Read current prices from the catalog.
- Answered, no-answer and refused results are charged. Failed captures are not.
- A job holds up to 100 prompts and 500 answers.
- Screenshots are an add-on, charged when one is captured. Answers and raw responses are kept for 12 months.

## When to Use

- A brand sells in China, and the question is what Doubao, DeepSeek, Qwen or Yuanbao tell buyers there.
- You need the same prompt on many assistants in one response format, to count mentions and sources yourself.
- You need to tell sources an answer used from sources the engine only found.

For one or two prompts, asking the assistant by hand is free. For dashboards with content recommendations, see the monitoring tools in the ai-seo skill, which also describes a DIY method.

## Relevant Skills

- **ai-seo**: monitoring AI visibility and citations
- **competitor-profiling**: which competitors AI answers name
