# OneFeedAPI

Measure reads on WeChat Official Account articles and locate spoken campaign claims in WeChat Channels videos.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | Yes | HTTP GET for a single article snapshot or a timed video transcript |
| MCP | Yes | Hosted server with free operation discovery and price previews |
| CLI | Yes | [Command reference](https://github.com/onefeedapi/onefeedapi-cli) |
| SDK | Yes | [Python](https://github.com/onefeedapi/onefeedapi-python) and [JavaScript](https://github.com/onefeedapi/onefeedapi-js) |

## Authentication

Create a key in the [console](https://onefeedapi.com/en/console/). Store it as ONEFEED_API_KEY in a secret manager or a private environment variable. Send it in the Authorization header as a Bearer token. Keep credentials and job handles out of reports and chat.

## Setup

Connect a remote MCP client to `https://onefeedapi.com/mcp`. Before fetching data, use `describe` with `{"capability":"wechat_mp.articles.metrics"}` to check required fields and the current price. For HTTP requests, set ONEFEED_MAX_USD to the approved per-request ceiling in US dollars. Budget for the whole batch separately.

## Compare two article snapshots

The following Python 3 example requires a long article link in ARTICLE_URL. Pass the original link intact so the query encoder preserves __biz, mid, idx and sn. Each execution requests a paid snapshot. Save the output with the article ID and observation time.

```python
import json
import os
from datetime import datetime, timezone
from urllib.parse import urlencode
from urllib.request import Request, urlopen

endpoint = "https://onefeedapi.com/v1/wechat_mp/articles/metrics"
query = urlencode({"url": os.environ["ARTICLE_URL"]})
request = Request(endpoint + "?" + query, headers={
    "Authorization": "Bearer " + os.environ["ONEFEED_API_KEY"],
    "X-Max-Price": os.environ["ONEFEED_MAX_USD"],
})
with urlopen(request, timeout=30) as response:
    item = json.load(response)["data"]["item"]

flags = {x["field"]: x["kind"] for x in item.get("approximate") or []}
reads = (item.get("metrics") or {}).get("views")
print(json.dumps({
    "article": item["id"],
    "observed": datetime.now(timezone.utc).isoformat(),
    "reads": reads,
    "precision": "missing" if reads is None else flags.get("metrics.views", "exact"),
}))
```

Compare the same article at fixed ages after publication, such as 24 and 48 hours. If the first snapshot shows 98,500 exact reads and the second is a lower bound of 100,000, report a gain of at least 1,500. Two lower bounds alone cannot establish growth. Leave missing readings blank.

## Locate the campaign message in a Channels video

1. Preview `wechat_channels.videos.transcript.get` with MCP `describe`. Check the duration lookup and transcription charges. Obtain approval before submitting a public Channels share link.
2. Use `GET /v1/wechat_channels/videos/transcript/get` with the share link in `url`. If the response says processing, save `data.item.job` privately and wait the number of seconds in `data.item.retry_after_seconds`.
3. Request the same endpoint with only `job` as the query parameter while processing. Reposting the URL can start another task. Successful jobs settle automatically even if nobody retrieves the result.
4. In the completed standard response, inspect `data.item.segments`. Keep the start and end times in seconds with the quotation. Check the original recording for restrictions such as “weekends only” before coding a promotion as an unconditional discount.

## Documentation

- [Article metrics and approximation flags](https://onefeedapi.com/apis/wechat_mp/articles/metrics/)
- [Channels video inputs and job retrieval](https://onefeedapi.com/apis/wechat_channels/videos/transcript/get/)
- [Hosted MCP setup](https://onefeedapi.com/mcp/)
