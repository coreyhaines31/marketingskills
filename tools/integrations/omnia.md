# Omnia

> **◆ Verified Partner integration.** Omnia sponsors Marketing Skills. This integration is disclosed and vetted for fit; it does **not** change what any skill recommends. It's listed here alongside the neutral options for the same job — use it when it's the right fit, not because it's a partner. See [Verified Partners](../REGISTRY.md#verified-partners).

Answer engine optimization (AEO) platform that monitors how AI engines answer a brand's buyer prompts and turns what it finds into Projects: scoped pieces of work that you, your AI assistant, or the built-in Omnia Agent carry out, close with an outcome, and remeasure. Works inside Claude, ChatGPT, and other MCP clients as well as in its own app.

## When to Use

Use when the user wants to monitor and improve their brand's visibility in AI search answers: track brand mentions, Share of Voice, citations, and sentiment; see whether answers recommend the brand; compare competitors; and keep a board of the work that follows from the data.

There are three ways to work with it:

- **In the assistant you already use (MCP):** Connect Omnia to Claude, ChatGPT, or a coding agent. The assistant reads live monitoring data, opens Omnia's Monitor, Prompts, and Projects as interactive views in the chat, and creates, updates, and closes Projects. Omnia also serves its own AEO method to the assistant as skills. Pair it with the ai-seo and content-strategy skills to write the briefs, pages, and outreach a Project calls for.
- **Built-in Omnia Agent:** Inside Omnia, your Omnia Agent researches sources, suggests Projects, creates or updates content, and publishes or sends outreach through connected apps with user approval. It runs in Omnia, not in Claude or ChatGPT; the Projects it prepares can be read and continued from a connected assistant.
- **API:** Build recurring reports, exports, and scripts, or sync Projects with another tracker.

For a small audit, manual prompt checks and a spreadsheet are sufficient. See the ai-seo skill for other monitoring tools and options.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST API for brands, prompts, AI answers, performance, saved prompt views, and Projects |
| MCP | ✓ | Remote Streamable HTTP server; OAuth; data, Projects, interactive app, skills, and API-documentation tools |
| CLI | - | No dedicated CLI documented; use HTTP requests |
| SDK | - | No official SDK documented; use a standard HTTP client |

One MCP connection gives the assistant:

| Family | What it does |
|--------|--------------|
| Data | Reads visibility, Share of Voice, citations, sentiment, prompts, and AI answers with their sources; compares periods; creates exports |
| Projects | Reads the brand's board (Suggested, Todo, In progress, Done), creates Projects, rewrites briefs, moves and closes them with an outcome, and reads the files a Project holds |
| Apps | Opens the Monitor, the Prompts table, the Projects board, brand setup, and prompt suggestions as interactive views next to the answer, in clients that render MCP Apps (Claude and ChatGPT among them). Text-only clients such as terminal agents get the same result as a text summary |
| Skills | Serves Omnia's method for reading the data, closing visibility gaps, writing prompts, running the board, onboarding a brand, and scheduling a weekly report |
| Setup and monitoring | Sets up a new brand with its competitors and prompts, each step confirmed by the user; adds, pauses, and edits prompts; saves Monitor views |
| Discovery | Searches the live API reference and returns endpoint schemas for writing API code |

The [MCP overview](https://docs.useomnia.com/mcp) covers the data and discovery tools; the [November release notes](https://www.useomnia.com/blog/november-product-update) cover the interactive views, skills, and brand setup. Engine filters include ChatGPT (`openai`), Perplexity, Google AI Overviews, Google AI Mode, Gemini, Grok, Copilot, and Claude; check the account's monitored engines before comparing results.

The built-in [Omnia Agent](https://www.useomnia.com/omnia-agent) researches citation sources, [suggests Projects](https://www.useomnia.com/project-suggestions) from the brand's data, drafts and updates content, and supports publishing and third-party outreach through connected apps with user approval. Those execution features run inside Omnia. Through MCP, an assistant changes a defined set of things in Omnia (Projects, prompts, views, brand setup) and publishes nothing to the user's site on Omnia's behalf; the work a Project describes is done with the assistant's own tools, such as a repository or CMS it can edit.

## Authentication

- **MCP:** OAuth with a regular Omnia account, the same one used for the Omnia app; an account can be created during sign-in. Complete sign-in in the client; do not put an API key into the OAuth config. Connected assistants are listed, and can be disconnected, under Settings → Connected apps in Omnia.
- **API:** Generate a key on the [API access page](https://app.useomnia.com/api-access). Send `Authorization: Bearer $OMNIA_API_KEY`.
- Store the API key in an environment variable or secret manager. Keep it out of source control, frontend code, and logs; revoke exposed keys.

See [API authentication](https://docs.useomnia.com/api/authentication).

## MCP Setup

The server is `https://app.useomnia.com/mcp` (Streamable HTTP, OAuth). The [connection guide](https://docs.useomnia.com/mcp/connecting) has one-click links and current steps for each client, plus a short "For agents" note per client on what to do when Omnia's tools are missing.

**Claude (web, desktop, mobile)**

Use the **Add to Claude** link in the connection guide, or go to Customize → Connectors → Add → Custom → Web and enter the server URL. Then open the Omnia connector, click **Connect**, and sign in. On Team and Enterprise workspaces an owner adds the connector once; members then connect their own accounts.

**ChatGPT**

Install the Omnia plugin from the **Add to ChatGPT** link in the connection guide and sign in when prompted. If the plugin is unavailable in a workspace, add the server URL as a custom MCP server with OAuth.

**Claude Code**

```bash
claude mcp add --transport http omnia https://app.useomnia.com/mcp
claude mcp login omnia
```

Or authenticate from a session: `/mcp` → omnia → Authenticate.

**Codex**

```bash
codex mcp add omnia --url https://app.useomnia.com/mcp
codex mcp login omnia
```

**Other clients**

Gemini, Grok, Perplexity, Le Chat, Cursor, VS Code (GitHub Copilot), and Devin Desktop are covered in the connection guide. For stdio-only clients, proxy the server with `mcp-remote`:

```bash
npx -y mcp-remote https://app.useomnia.com/mcp
```

Point the client's config at that wrapper and follow its OAuth flow.

### After Connecting

1. List the server's tools and read their input schemas. Do not guess tool names or assume every tool is read-only.
2. List the brands and confirm the intended one is accessible; every other call needs its id.
3. Read the Omnia skill that fits the task before starting it. Skills are MCP resources under `skill://omnia/`; clients that do not read resources get the same text through the server's skill tools.
4. For a question across many answers, start from aggregated metrics, then read individual AI answers only for the prompts that matter.

Example requests:

- "For our tracked buyer prompts, compare brand mentions over the last two equal periods, separate citations from recommendations, and show the cited URLs behind persistent gaps."
- "Find the three visibility gaps most worth closing this month and add them to the board as Projects."
- "Read PRJ-12 and make the technical fixes it describes in this repository, then mark it done with a summary of what shipped."
- "Send me this report every Monday." (In Claude, this becomes a scheduled task in the user's account.)

## Working With Projects

A Project is one concrete piece of AEO work for a brand, scoped so it can be finished and closed with an outcome. Projects live on the brand's board in Omnia, where the user, the Omnia Agent, and any connected assistant read the same record, so the plan outlasts a single conversation.

- **Board:** four columns: Suggested (proposed by the Omnia Agent, not yet picked up), Todo, In progress, and Done. Each Project has a reference such as `PRJ-12`, a headline, a summary, a Markdown brief, a priority, and a category: Content Creation, Content Optimization, Technical, Outreach, or Monitoring.
- **Read before proposing:** check the board, discarded Projects included, so new work does not repeat something already done, dropped, or found to have no impact.
- **Create with a baseline:** write the brief as why now, the work, the target prompts and engines, today's numbers, and the expected result. The user decides what goes on the board.
- **Work it:** move the Project to In progress when work starts, and rewrite the brief when the scope changes.
- **Close with an outcome:** when the work is in place, move the Project to Done with a summary of what shipped and where to find it. Record what shipped, not an impact claim.
- **Check impact:** after a Project is Done, Omnia runs its own check on later monitoring data and reports whether the Project moved anything. Treat that as one signal: remeasure the same prompts with the same filters, and remember that citation changes do not prove the Project caused them.
- **Hand off from Omnia:** a Project's menu in Omnia can open it in Claude or ChatGPT with the prompt already written.

## API Setup and Common Operations

The base URL is `https://app.useomnia.com/api/v1`. The examples below require `curl` and an API key supplied securely as `OMNIA_API_KEY`.

### Find the Brand and Prompts

```bash
: "${OMNIA_API_KEY:?Set OMNIA_API_KEY through your secret manager or local environment}"
curl --fail-with-body --silent --show-error \
  'https://app.useomnia.com/api/v1/brands?pageSize=100' \
  -H "Authorization: Bearer $OMNIA_API_KEY"
```

Select the intended brand from `data.brands` and set `OMNIA_BRAND_ID` to its `id` (a UUID). Then read its prompts:

```bash
: "${OMNIA_BRAND_ID:?Set OMNIA_BRAND_ID from the brands response}"
curl --fail-with-body --silent --show-error \
  "https://app.useomnia.com/api/v1/brands/$OMNIA_BRAND_ID/prompts?pageSize=100" \
  -H "Authorization: Bearer $OMNIA_API_KEY"
```

The [brand prompt endpoint](https://docs.useomnia.com/api/prompt/list-brand-prompts) returns `data.prompts` and supports `type` (`Branded` or `Non-Branded`), `countries`, `tags`, and `status` (`active` or `paused`) filters. Its optional `startDate`/`endDate` range sets the window for each prompt's returned `shareOfVoice` and `netSentiment` and for metric-based sorting; it defaults to the last seven days.

### Compare Share of Voice

Set `OMNIA_START_DATE` and `OMNIA_END_DATE` to an inclusive ISO date range with collected data (for example, `2026-10-01` and `2026-10-07`).

```bash
: "${OMNIA_START_DATE:?Set OMNIA_START_DATE}"
: "${OMNIA_END_DATE:?Set OMNIA_END_DATE}"
curl --fail-with-body --silent --show-error --get \
  "https://app.useomnia.com/api/v1/brands/$OMNIA_BRAND_ID/share-of-voice/aggregates" \
  -H "Authorization: Bearer $OMNIA_API_KEY" \
  --data-urlencode "startDate=$OMNIA_START_DATE" \
  --data-urlencode "endDate=$OMNIA_END_DATE" \
  --data-urlencode 'engine=openai' \
  --data-urlencode 'pageSize=100'
```

The [endpoint reference](https://docs.useomnia.com/api/brand/performance/get-share-of-voice-aggregates) documents `engine`, `locations`, `tags`, and `promptType` (`Branded` or `Non-Branded`) filters. Results include `data.aggregates` with `brand`, `mentionCount`, `rank`, `relationship`, and `shareOfVoice`. Share of Voice is each brand's portion of all brand mentions in the sampled answers, not its citation rate. Preserve filters and sampling when comparing periods.

### Inspect the Evidence

These are read-only operations; consult each linked schema for required parameters and response fields:

| Job | Endpoint | Reference |
|-----|----------|-----------|
| Measure brand appearance | `GET /brands/{brand}/visibility/aggregates` | [Visibility aggregates](https://docs.useomnia.com/api/brand/performance/get-visibility-aggregates) |
| Analyze sentiment by brand and feature | `GET /brands/{brand}/sentiment/aggregates` | [Sentiment aggregates](https://docs.useomnia.com/api/brand/performance/get-sentiment-aggregates) |
| Read brand details | `GET /brands/{brand}` | [Brand details](https://docs.useomnia.com/api/brand/get-brand) |
| List answers behind a prompt's metrics | `GET /prompts/{prompt}/ai-answers` | [AI answers](https://docs.useomnia.com/api/ai-answer/list-ai-answers) |
| Read one answer's full text and citations | `GET /ai-answers/{ai-answer}` | [AI answer](https://docs.useomnia.com/api/ai-answer/get-ai-answer) |
| Find cited pages for a prompt | `GET /prompts/{prompt}/citations/aggregates` | [Citation aggregates](https://docs.useomnia.com/api/prompt/performance/get-citations-aggregates) |
| Compare share of voice over time | `GET /brands/{brand}/share-of-voice/timeseries` | [Time series](https://docs.useomnia.com/api/brand/performance/get-share-of-voice-time-series) |

Paths are relative to the API base URL. AI-answer and performance queries require `startDate` and `endDate`. Visibility measures the share of monitored prompts whose answers mention a brand; sentiment aggregates count endorsed, undermined, and neutral feature mentions. The answer listing returns metadata (engine, `mentioned`, `mentionedBrands`, cited `domains`), not the answer text; fetch individual answers to read the wording and distinguish recommendations from passing mentions, and read cited pages before treating brand absence as a content gap.

### Work the Projects Board

| Job | Endpoint | Reference |
|-----|----------|-----------|
| List a brand's Projects | `GET /brands/{brand}/projects` | [List Projects](https://docs.useomnia.com/api/project/list-projects) |
| Add work to the board | `POST /brands/{brand}/projects` | [Create Project](https://docs.useomnia.com/api/project/create-project) |
| Read one Project and its brief | `GET /projects/{project}` | [Get Project](https://docs.useomnia.com/api/project/get-project) |
| Move, rewrite, close, discard, or restore | `PATCH /projects/{project}` | [Update Project](https://docs.useomnia.com/api/project/update-project) |
| Read delivered and uploaded files | `GET /projects/{project}/files` | [List Project files](https://docs.useomnia.com/api/project/list-project-files) |

A Project can be addressed by its id, or by its reference (`PRJ-n`) together with the `brand` query parameter, since each brand numbers its Projects from PRJ-1. Moving a Project to `done` takes an `outcomeSummary` of what shipped and where. File listings return signed download URLs that expire; list again for fresh ones. Use these endpoints to record progress made outside Omnia or to mirror the board in another tracker.

## Practical Workflows

1. **Visibility monitoring:** Select commercially relevant tracked prompts, record engine/location/date filters, and compare brand mentions and Share of Voice across equal periods. In Claude or ChatGPT, open the Monitor view beside the answer so the user can change the period, engines, or prompt set themselves.
2. **Competitor analysis:** Compare `competitor` rows in visibility and Share of Voice aggregates, and check `mentionedBrands` in AI answers. Review recurring recommendations and their context.
3. **Citation-gap analysis:** Inspect cited URLs for prompts where competing brands appear and the user's brand does not. Check whether those pages actually cover the competitors, then distinguish missing owned answers from missing credible third-party coverage.
4. **From gap to Project:** Combine repeated gaps with customer questions, product fit, available evidence, and effort. Offer the strongest few as Projects, each with its target prompts and baseline, and create the ones the user picks.
5. **Do the work and close it:** Pick up a Project, draft the page update, content brief, technical fix, or outreach it calls for, and close it with what shipped. Remeasure the same prompts afterward and read Omnia's impact verdict. Observed patterns inform priorities; they do not prove a cause or guarantee a remedy.
6. **Recurring report:** Schedule a weekly summary for one brand, a few, or an agency portfolio, covering what moved and which Projects are waiting on the user.

Use the `ai-seo` and `content-strategy` skills for interpretation, decisions, and execution. Omnia's own skills explain how its tools, metrics, and board work.

## Limitations and Prerequisites

- An active account, accessible brand, and collected prompt-monitoring data are required for meaningful analysis. The MCP connection needs no separate plan or add-on. Monitoring limits, credits, and exports depend on the plan.
- Interactive views depend on the client. Claude and ChatGPT render them; terminal and editor agents get text summaries of the same data.
- The Omnia Agent runs in Omnia, not in the connected assistant. Publishing and outreach through connected apps happen there, with user approval.
- MCP uses interactive OAuth. For unattended scripts, use the documented API-key flow (keys start with `ot_`); store the key in `OMNIA_API_KEY`. API-key authentication on the MCP server is not documented here.
- Rate limits: token bucket; each GET costs 1 token and each write costs 5. Check `X-RateLimit-Remaining`, and on `429` back off using `Retry-After`. See [rate limiting](https://docs.useomnia.com/api/rate-limiting).
- Some operations consume credits, and they do so the same way from an assistant as in the app. Check the account's credit balance before enabling automated workflows that may spend credits.
- AI answers vary between runs, engines, locations, and time periods. Monitoring reflects the configured prompt sample, not every buyer conversation or actual search demand. Citation changes do not prove an intervention caused recommendations.
- MCP and the API both support writes. Read the current schema and confirm intended scope before changing brands, prompts, Projects, or monitoring; the user decides what goes on the board and what is dropped, and deleting a brand or prompt can remove history permanently.
- Follow pagination `links.next` until exhausted (`pageSize` accepts 5–100). AI-answer listing warns that page lengths and reported totals can be approximate. See [pagination](https://docs.useomnia.com/api/pagination) and the AI-answer reference above.
- Response shapes vary by endpoint. Parse the documented `data` fields; [streaming metrics exports](https://docs.useomnia.com/api/brand/performance/stream-metrics-export) use NDJSON, while [asynchronous metrics exports](https://docs.useomnia.com/api/brand/performance/create-metrics-export-task) produce a downloadable ZIP with NDJSON or CSV files. Exports cover Share of Voice, visibility, and citations at brand or prompt granularity. Async results can be obtained by polling or completion webhooks; see [responses](https://docs.useomnia.com/api/responses) and [async operations](https://docs.useomnia.com/api/async-operations).

## Documentation

- [REST API overview](https://docs.useomnia.com/api)
- [MCP overview and tool families](https://docs.useomnia.com/mcp)
- [Connecting an assistant to Omnia](https://docs.useomnia.com/mcp/connecting)
- [Release notes for the MCP apps, Projects, and skills (November 2026)](https://www.useomnia.com/blog/november-product-update)
