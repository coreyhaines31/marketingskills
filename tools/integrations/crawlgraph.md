# CrawlGraph

Compare the referring domains observed for one site in two dated Common Crawl graphs.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | List releases and compare referring domains over HTTPS |
| MCP | ✓ | Hosted server with `releases` and `backlink_changes` tools |
| CLI | - | No CLI required |
| SDK | - | The example uses the Python 3 standard library |

## Authentication

Load an existing [API key](https://crawlgraph.com/docs/api#authentication) into `CRAWLGRAPH_API_KEY` through your secret manager. Send it in the `Authorization: Bearer` header. Keep the key out of prompts, URLs and logs.

Free accounts share 15 backlink calls per UTC month across the API and [MCP](https://crawlgraph.com/docs/api#mcp) at `https://crawlgraph.com/mcp`. Listing releases costs nothing. Each comparison uses one call, even if the server reports that the comparison is unavailable. Competitor gap analysis requires paid access.

For MCP, configure a remote HTTP connection with the same bearer token in the client’s secret settings. Check `tools/list` before choosing a tool. If the client lacks `backlink_changes`, use the HTTP example below. Running both comparisons would consume two calls.

## Compare two releases

Each graph covers three crawls. Adjacent monthly graphs share two of them. Pin two non-overlapping windows, such as April–June and July–September 2026, so you can reproduce the comparison later.

Use [GET /api/v1/releases](https://crawlgraph.com/docs/api#endpoint-releases) to check availability, then [GET /api/v1/changes](https://crawlgraph.com/docs/api#endpoint-changes) to compare the two sets. Both calls use the `https://crawlgraph.com/api/v1/` base URL. Subtracting two ranked backlink lists can make a domain look absent just because it fell below the row limit.

Set `domain` to a bare domain you have approval to query. Save this as `compare.py` and run `python3 compare.py`. It makes at most two requests and never retries. It reads a full comparison into memory. For very large domains, check the snapshot limit below before running it.

```python
import json
import os
from http.client import HTTPException, HTTPSConnection
from urllib.parse import urlencode

domain = "iana.org"
domain = domain.strip().lower()
older = "cc-main-2026-apr-may-jun"
newer = "cc-main-2026-jul-aug-sep"
key = os.getenv("CRAWLGRAPH_API_KEY", "")
if not key or any(not 33 <= ord(c) <= 126 for c in key):
    raise SystemExit("Check CRAWLGRAPH_API_KEY before running.")

def get(path):
    conn = HTTPSConnection("crawlgraph.com", timeout=30)
    try:
        conn.request("GET", "/api/v1/" + path,
                     headers={"Authorization": "Bearer " + key})
        response = conn.getresponse()
        if response.status != 200:
            raise SystemExit(f"HTTP {response.status}. No comparison reported.")
        return json.load(response), response.getheader("X-RateLimit-Remaining-Backlinks")
    finally:
        conn.close()

try:
    catalog, remaining = get("releases")
    available = {r["id"] for r in catalog["releases"] if r["available"] is True}
    if older == newer or not {older, newer} <= available:
        raise SystemExit("Select two distinct, available releases.")
    if remaining is None or int(remaining) < 1:
        raise SystemExit("No confirmed quota remaining. Comparison skipped.")

    query = urlencode({"domain": domain, "from": older, "to": newer})
    data, _ = get("changes?" + query)
    if data["comparison_available"] is not True:
        raise SystemExit("Comparison unavailable. Ignore placeholder counts.")
    if (data["domain"], data["from_release"]["id"], data["to_release"]["id"]) != (
        domain, older, newer
    ):
        raise SystemExit("Unexpected domain or releases. Check the request.")
    if data["truncated"] is not False:
        raise SystemExit("Partial comparison. Withholding totals and examples.")

    counts = data["counts"]
    before, after = counts["from_snapshot"], counts["to_snapshot"]
    if any(type(v) is not int or v < 0 for v in (
        before, after, counts["added"], counts["removed"]
    )):
        raise SystemExit("Invalid counts. Withholding comparison.")
    if min(before, after) <= 0:
        raise SystemExit("At least one snapshot is empty. Evidence is inconclusive.")
    added, removed = data["added"], data["removed"]
    if (len(added), len(removed)) != (counts["added"], counts["removed"]) or (
        before - len(removed) != after - len(added)
    ):
        raise SystemExit("Inconsistent counts. Withholding comparison.")

    old_only = [r["linking_domain"] for r in removed]
    new_only = [r["linking_domain"] for r in added]
    if (len(removed) > before or len(added) > after or
            len(set(old_only + new_only)) != len(removed) + len(added)):
        raise SystemExit("Inconsistent domain lists. Withholding comparison.")
    print(domain, "referring domains observed")
    print(older, before, "total,", len(removed), "only here. Examples", old_only[:3])
    print(newer, after, "total,", len(added), "only here. Examples", new_only[:3])
except (HTTPException, OSError, ValueError, TypeError, KeyError):
    raise SystemExit("Request failed or incomplete response. No comparison reported.")
```

## Interpret the result

Suppose both snapshots contain 50 referring domains and each has three unique to that window. You observed 47 domains in both. The net change is zero, yet six domains merit a closer look.

Report the two release IDs alongside the counts. An `added` domain appeared only in the newer graph. A `removed` domain appeared only in the older one. Check the source pages before claiming that anyone created or deleted a link.

Each snapshot is capped at 100,000 referring domains. If `truncated` is true, the cap alone could explain a difference. If a request times out, check [remaining quota](https://crawlgraph.com/docs/api#quotas) before running again. For HTTP 429, check `Retry-After`.
