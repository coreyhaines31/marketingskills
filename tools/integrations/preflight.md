# Preflight

Pre-launch conversion evaluation and copy evolution for user-facing assets (Meta/social still image ads, video ads, landing pages, paywalls, pricing pages, lifecycle emails, and CTAs) via a hosted MCP server, CLI, and JSON-RPC HTTP endpoint. Compares 2 to N variants side by side in both presentation orders (`decide`), iterates copy or image briefs (`evolve`), and grades predictions against settled live outcomes (`report`). It evaluates drafts before launch; it does not run live split tests or serve traffic.

Details below were checked against the [Preflight MCP skill doc](https://preflight.tech/skill.md) and [benchmark report](https://preflight.tech/research) on 2026-12-10.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | JSON-RPC over Streamable HTTP at `https://preflight.tech/api/mcp`; OpenAPI spec at `https://preflight.tech/openapi.json` |
| MCP | ✓ | Hosted Streamable HTTP server at `https://preflight.tech/api/mcp`, three tools (`decide`, `evolve`, `report`) |
| CLI | ✓ | `npx run-preflight` (zero-dependency Node 18+ CLI on npm) |
| SDK | - | Use the MCP server, CLI, or plain HTTP |

## Authentication

- **OAuth 2.1 (recommended for interactive MCP clients):** Connect to `https://preflight.tech/api/mcp` and sign in via browser OAuth; new accounts start with a `$10` free balance (no card required).
- **Bearer API key (CLI and unattended scripts):** Sign up at [preflight.tech/signup](https://preflight.tech/signup) and copy your key from `/account`, or run `npx run-preflight signup you@company.com` (verifying the email unlocks the `$10` starter balance and rotates the key).
- **Env var (convention):** `PREFLIGHT_API_KEY`
- **Header:** `Authorization: Bearer $PREFLIGHT_API_KEY`

## MCP Setup

```bash
# Claude Code (OAuth 2.1)
claude mcp add --transport http preflight https://preflight.tech/api/mcp

# OpenAI Codex CLI (OAuth 2.1)
codex mcp add preflight --url https://preflight.tech/api/mcp
codex mcp login preflight
```

```json
// Cursor (.cursor/mcp.json)
{
  "mcpServers": {
    "preflight": {
      "url": "https://preflight.tech/api/mcp"
    }
  }
}
```

```toml
# Codex static Bearer key (~/.codex/config.toml)
[mcp_servers.preflight]
url = "https://preflight.tech/api/mcp"
bearer_token_env_var = "PREFLIGHT_API_KEY"
```

Clients that only accept stdio can connect via `npx -y mcp-remote https://preflight.tech/api/mcp`.

| MCP tool | What it does |
|----------|--------------|
| `decide` | Compares 2 to N variants (text, public URLs, images, or video ads) in both orders; returns `DECISIVE_WIN` only when all 4 checks on the deciding pair agree, else `TIED_LOW_SIGNAL`, plus a `prediction_id` |
| `evolve` | Generates and ranks candidate copy (or cooperative visual briefs) over 1 to 3 rounds with fact/banned-claim linting and a fresh exit check (`overfit_warning`) |
| `report` | Grades a saved `prediction_id` against settled live test outcomes (`cvr`, `ctr`, `cpa`, `roas`); refunds 100% of the prediction's credit cost when original variants and minimum exposure thresholds are provided |

## CLI Setup

```bash
# Compare two headlines (requires PREFLIGHT_API_KEY)
npx run-preflight decide "Variant A" "Variant B" \
  --surface landing_page \
  --audience "B2B SaaS founders"
```

## Common Agent Operations

### Rank variants before launch (`decide`)

```bash
curl -sS https://preflight.tech/api/mcp \
  -H "Authorization: Bearer $PREFLIGHT_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "decide",
      "arguments": {
        "surface": "landing_page",
        "audience": "B2B SaaS founders",
        "context": "Self-serve developer tool, $49/mo starter plan",
        "variants": [
          {"id": "v1", "text": "Deploy Postgres previews on every pull request in 15 seconds."},
          {"id": "v2", "text": "Modern database infrastructure for fast-moving teams."}
        ]
      }
    }
  }'
```

Key response fields:
- `verdict_status`: `"DECISIVE_WIN"` (all 4 answers on the final pair agree) or `"TIED_LOW_SIGNAL"` (too close to call — make a bolder change rather than shipping minor tweaks)
- `prediction_id`: pass to `report` once live test results settle

### Evolve stronger copy drafts (`evolve`)

Pass `baseline_assets`, `surface`, `audience`, `verified_facts`, and `banned_claims` with `max_rounds: 1` (fast) to `3` (deeper search). Check `overfit_warning` before shipping and validate evolved copy in a live A/B test.

### Grade predictions against live results (`report`)

Once an experiment settles, call `report` with `prediction_id`, `metric_name` (`"cvr"`, `"ctr"`, `"cpa"`, `"roas"` — default is `"cpa"`), `outcomes`, and the original unmodified `variants` (meeting at least one exposure floor: `impressions >= 200`, `clicks >= 20`, `conversions >= 5`, `spend >= 10`, or `sample_size >= 100`) to log accuracy and trigger the 100% credit rebate.

## Example Prompts (with the MCP server connected)

- "Compare these three pricing-page headlines with Preflight for Series A engineering managers and only ship a winner if it returns `DECISIVE_WIN`."
- "Use Preflight `decide` to rank these four Meta still image ads before I upload them to Ads Manager."
- "Evolve two stronger hero variants from our current homepage copy without using any claims outside our verified facts list."

## Other Ways to Do This

- **Live A/B testing**: run traffic split tests directly in [Optimizely](optimizely.md), PostHog, Meta Ads, or your email service provider. Live traffic is ground truth; Preflight only screens drafts before you spend traffic or when traffic is too low for a split test.
- **DIY blind pairwise prompting**: send two variants side by side to a frontier LLM in both orders (A-vs-B and B-vs-A) and treat splits as ties. Costs raw API tokens with no extra service, though you maintain the harness and outcome tracking yourself.
- **Human message testing**: run qualitative copy tests with real ICP respondents (e.g. Wynter or user interviews) for high-stakes positioning changes.

## Accuracy Limits and Plans

- **Published blind benchmarks** ([preflight.tech/research](https://preflight.tech/research)): Meta still image ads `72.3%` overall / `80.4%` on unanimous 4/4 calls (`139` pairs), commercial UX/UI and paywall A/B tests `85.7%` (`61` pairs), warm subscriber emails `71.9%` (`343` pairs), zero-recall web and email pairs `66.2%` (`973` pairs), retrospective Meta video ads `61.9%` overall / `81.8%` on unanimous CTR calls (`63` pairs).
- **Known misses**: Google Search text ads perform at coin-flip accuracy (~50%), YouTube video ads are unproven (`13/30`), and real-traffic conversion lift from `evolve`-written copy is still being measured.
- **Pricing**: token-metered at cost (roughly `$0.07` per `decide` comparison); new accounts get `$10` free with no card, and `report` refunds 100% of verified predictions. Data stays private unless `public: true` is passed to `report`.

## When to Use

- Narrowing 5 to 20 agent-generated ad, email, or landing-page drafts down to 1 or 2 candidates before spending traffic
- Checking whether two variants are meaningfully different or too close to call (`TIED_LOW_SIGNAL`)
- Screening Meta still image ads or landing-page redesigns before launching a live split test

## Relevant Skills

- ab-testing
- ad-creative
- ads
- copy-editing
- copywriting
- cro
- emails
- launch
- paywalls
- pricing
