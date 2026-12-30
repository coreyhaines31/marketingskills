# AskPull

API that sends a question to the websites, apps or official APIs of AI platforms and returns the answers with their sources, citations and search queries. Covers Chinese platforms (Doubao, DeepSeek, Yuanbao, Qwen, Kimi, ERNIE, Baidu AI Search, WeChat Search) as well as ChatGPT, Gemini, Perplexity, Copilot and Google AI Overviews. Works out mention and citation rates from the answers it collected. Billed per valid answer from a prepaid balance.

Facts below come from the [documentation](https://askpull.app/en/docs) and the public [endpoint catalog](https://api.askpull.app/v1/platforms) on 2026-12-29.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.askpull.app/v1`. Tasks run in the background; poll or use a webhook |
| MCP | ✓ | Hosted, `https://mcp.askpull.app/mcp` (Streamable HTTP), OAuth or API key |
| CLI | - | |
| SDK | ✓ | `pip install askpull`, `npm install askpull` |

## Authentication

- **Type**: Bearer token
- **Header**: `Authorization: Bearer {ASKPULL_KEY}`
- **Env var** (convention): `ASKPULL_KEY`
- **Get key**: [askpull.app/console#/keys](https://askpull.app/console#/keys). Give each key its own spending cap.
- The endpoint catalog and quotes need no key.

A task can only be read with the key that created it.

## Common Agent Operations

### Endpoints and prices

```bash
GET https://api.askpull.app/v1/platforms
```

Each item has an `id`, `price_micros` (millionths of a US dollar per valid answer), `options` and `max_prompt`. The ID says where the answer comes from: `doubao.app` is the mobile app, `doubao.web` the website and `deepseek.api` the official API.

### Quote (free)

```bash
POST https://api.askpull.app/v1/answers/quote

{
  "prompts": ["What are the best CRM tools for small agencies?"],
  "engines": ["doubao.web_signed_out", "deepseek.web", "chatgpt.web"],
  "samples": 3
}
```

This is 9 answers. `max_price_usd` in the response is the most the task can cost (`0.08145` for this request). Show it to the user before submitting.

### Ask

```bash
POST https://api.askpull.app/v1/answers
Authorization: Bearer $ASKPULL_KEY
Idempotency-Key: crm-2027-01
X-Max-Price: 0.08145

{
  "prompts": ["What are the best CRM tools for small agencies?"],
  "engines": ["doubao.web_signed_out", "deepseek.web", "chatgpt.web"],
  "samples": 3
}
```

Both extra headers are required. The response has a `task_id`. To resend after a timeout, use the same `Idempotency-Key` and body: nothing is created or charged twice. `country` and `region` work only on endpoints that list them.

### Read the answers

```bash
GET https://api.askpull.app/v1/tasks/{task_id}
Authorization: Bearer $ASKPULL_KEY
```

`status` goes from `queued` and `processing` to `completed`, `partial` or `failed`. Each item in `requests` has an `outcome` (`answered`, `refused`, `no_answer` or `failed`) and a `result`:

```json
{
  "text": "For a small agency, ...",
  "sources": [
    { "title": "Best CRM for agencies", "url": "https://example.com/crm", "cited": true }
  ],
  "search_queries": ["best crm small agency"],
  "follow_ups": null
}
```

- `cited` separates pages the answer cites from pages it only found. It is `null` when the platform does not say.
- A field is `null` when the platform does not provide it.

### Mention and citation rates (free)

```bash
POST https://api.askpull.app/v1/reports/visibility
Authorization: Bearer $ASKPULL_KEY

{
  "task_ids": ["{task_id}"],
  "brand": "Acme CRM",
  "domains": ["acme.example"],
  "competitors": ["HubSpot", "Pipedrive"]
}
```

`rows` has one entry per endpoint with `mention_rate`, `citation_rate` and the competitors. Every rate comes with a 95% range and its sample size. When `enough` is `false`, there are too few answers to draw a conclusion; say so instead of reporting the rate.

`POST /v1/reports/compare` takes an earlier (`a`) and a later (`b`) group of tasks and returns a `verdict` such as `up`, `down` or `not_clear`.

### What the AI searched for (free)

```bash
GET https://api.askpull.app/v1/questions/from-answers?task_id={task_id}
Authorization: Bearer $ASKPULL_KEY
```

Lists the searches the AI ran and the follow-up questions it offered. Some platforms provide neither.

### Repeat every day or week

```bash
POST https://api.askpull.app/v1/monitors
Authorization: Bearer $ASKPULL_KEY

{
  "name": "Weekly CRM check",
  "prompts": ["What are the best CRM tools for small agencies?"],
  "engines": ["doubao.web_signed_out", "chatgpt.web"],
  "samples": 5,
  "brand": "Acme CRM",
  "frequency": "weekly",
  "weekday": 1,
  "hour": 1,
  "max_price_per_run": 0.05
}
```

Every run is billed. Add `quote_only: true` to see the price of one run without creating anything, and get the user's approval before creating it. Hours are in UTC.

## MCP

Hosted server at `https://mcp.askpull.app/mcp`. In Claude Code:

```bash
claude mcp add --transport http askpull https://mcp.askpull.app/mcp
```

Then run `/mcp` in a session to sign in with OAuth. Clients that can set headers can send `Authorization: Bearer $ASKPULL_KEY` instead.

Main tools: `platforms`, `ask` (quotes first, then submits), `get_task`, `get_answer`, `visibility_report`, `compare_visibility`, `questions_from_answers`, `create_monitor`.

## Pricing and Limits

| Endpoint | USD per valid answer |
|----------|-----:|
| Doubao website, signed out (`doubao.web_signed_out`) | 0.00625 |
| Doubao app or website (`doubao.app`, `doubao.web`) | 0.0191 |
| DeepSeek website (`deepseek.web`) | 0.0191 |
| Yuanbao app or website (`yuanbao.app`, `yuanbao.web`) | 0.0191 |
| Qwen website (`qwen.web`) | 0.00625 |
| ChatGPT website (`chatgpt.web`) | 0.0018 |
| Gemini website (`gemini.web`) | 0.00225 |
| Google AI Overviews (`google.ai_overview`) | 0.0016 |

- Failed captures, refusals and missing answers are not charged.
- One task holds up to 100 questions, 100 samples per question and endpoint, and 500 answers.
- An answer can take a few minutes. A request that has not finished after 30 minutes fails (60 for Google AI Overviews).
- 180 requests per 60 seconds per account. Over the limit, the API returns 429.
- Errors return `{ "error": "code" }`. A missing or wrong key returns 401 (`unauthorized`).
- Answers are kept for 6 months.
- Questions reach the platforms through third-party service providers or official APIs, depending on the endpoint. Leave out personal and confidential data. See the [privacy policy](https://askpull.app/en/privacy).
- Requests from a browser page are rejected. Call the API from a server or script.

## When to Use

- Check what Chinese AI platforms answer for a buyer question, and which pages they cite.
- Compare the same questions across Chinese and global platforms.
- Get mention and citation rates with sample sizes, and tell a real change from noise between two periods.

AskPull has no content editing or outreach features. For ChatGPT, Gemini and Google in one country, cloro returns raw answers and sources too. For a hosted dashboard with prompt discovery, see Omnia and the monitoring tools in the ai-seo skill, or the DIY method in that skill.

## Relevant Skills

- **ai-seo**: monitoring AI visibility and citations
- **competitor-profiling**: which competitors AI answers name and cite
- **content-strategy**: topics from the searches and follow-up questions of AI answers

## Docs

- [Documentation](https://askpull.app/en/docs)
- [OpenAPI file](https://askpull.app/openapi.json)
