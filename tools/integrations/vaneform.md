# Vaneform

Check a competitor's estimated visits, registration date and link rank in one cached domain lookup.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | HTTPS GET with JSON responses at `https://vaneform.com/api/v1` |
| MCP | ✓ | Streamable HTTP at `https://vaneform.com/mcp` |
| CLI | ✓ | The vendor's `vaneform` command supports single-domain lookups and comparisons |
| SDK | - | The examples use HTTP directly |

## Authentication

Create a key in the [account settings](https://vaneform.com/account/api). Load it into `VANEFORM_API_KEY` from a secret manager. Keep it out of URLs, prompts and version control.

Run the following examples in the same Bash session with curl and jq. Check the balance first. The account read costs zero credits.

```bash
vf_read() {
  : "${VANEFORM_API_KEY:?Set VANEFORM_API_KEY}"
  printf 'Authorization: Bearer %s\n' "$VANEFORM_API_KEY" |
    curl -fsS --max-time 30 --header @- "https://vaneform.com/api/v1/$1"
}

vf_read account | jq -e '{plan, remaining: .credits.remaining, resets_at: .credits.resets_at}'
```

## Check a candidate for a competitor shortlist

Start with a hostname. A standard lookup with usable data costs one credit. A missing snapshot costs zero. REST and MCP share a 24-hour receipt for the same account, host and lookup type.

```bash
vf_read 'domains/notion.so?include=scale,registry,popularity' |
  jq -e '{
    domain, status,
    scope: .scale.estimate,
    month: .scale.month,
    visits: .scale.visits,
    as_of: .scale.as_of,
    confidence: .scale.confidence,
    registered: .registry.created_at,
    link_rank: .popularity.link_rank,
    rank_as_of: .popularity.as_of,
    rank_confidence: .popularity.confidence
  }'
```

For a shortlist ranked by total monthly visits, use rows with `scope` set to `site`, a numeric `visits` value and the same `month`. Keep `search` estimates in a separate group. For example, if one candidate has 40,000 estimated visits from search and another has 60,000 across all channels, their total traffic order is still unknown.

- For `partial` results, check the returned fields individually. A registration date can be available even when visits are unknown. It dates the domain registration, which may predate the product launch.
- For `missing` or absent values, leave a gap in the comparison. The read uses the cache. Repeating it immediately can return the same gap.
- Cite Vaneform with the estimate scope, month, `as_of` and `confidence`. Link rank has its own date and confidence. For a site you operate, use first-party analytics for measured visits.

## Use the same lookup over MCP

Add the Streamable HTTP URL above to the client and configure bearer authentication through its secret settings. `tools/list` is public. Calls require the key. Run `get_account` with `{}` to check access, then call `lookup_domain` with these arguments.

```json
{
  "domain": "notion.so",
  "include": "scale,registry,popularity"
}
```

With the vendor CLI already available, `vaneform notion.so` reads the domain overview. For a breakdown of traffic sources by channel, see the [Similarweb guide](similarweb.md).

## References

Checked the [REST reference](https://vaneform.com/docs/api), [OpenAPI document](https://vaneform.com/api/v1/openapi.json), [CLI documentation](https://github.com/vaneform/vaneform-mcp) and live MCP tool schemas on 2026-12-14. The field projections were tested locally with sample data.
