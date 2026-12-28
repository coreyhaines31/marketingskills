# Clawifi

Web reading and search API for agents. Counts how often an exact text appears on a page, and gives a separate answer when the page could not be read. Also reads pages and PDFs as Markdown and searches the web.

The page checks below were run against the hosted MCP server on 2026-12-29. REST fields follow the [`POST /fetch` reference](https://clawifi.dev/docs/api/post-fetch).

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST, `https://api.clawifi.dev` |
| MCP | ✓ | Hosted, `https://api.clawifi.dev/mcp` (Streamable HTTP); tools `search`, `read`, `map`, `extract`, `crawl` |
| CLI | - | The `clawifi` command covers setup and monitors, not page checks |
| SDK | ✓ | Python (`clawifi` on PyPI) |

## Authentication

- **Type**: Bearer token, or OAuth sign-in from the MCP client
- **Header**: `Authorization: Bearer {CLAWIFI_API_KEY}`
- **Env var**: `CLAWIFI_API_KEY`
- **Get key**: [clawifi.dev/signup](https://clawifi.dev/signup). The key is shown once. A monthly credit cap can be set per key in the console.

`GET /account/me` is free and confirms that a key works:

```bash
curl -s https://api.clawifi.dev/account/me \
  -H "Authorization: Bearer $CLAWIFI_API_KEY"
```

## MCP Setup

```json
{
  "mcpServers": {
    "clawifi": {
      "url": "https://api.clawifi.dev/mcp"
    }
  }
}
```

The client asks for a sign-in on the first call. For unattended runs, send the key in the `Authorization` header instead.

## Check an Exact Text on a Page

Pass one address and the text to look for (case-sensitive, up to 200 characters).

MCP:

```text
read(urls="https://support.google.com/a/answer/81126", find="below 0.10%")
```

REST:

```bash
curl -s -X POST https://api.clawifi.dev/fetch \
  -H "Authorization: Bearer $CLAWIFI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://support.google.com/a/answer/81126",
    "find": "below 0.10%",
    "render": "auto",
    "skip_archive": true
  }'
```

Response (trimmed):

```json
{
  "mode_used": "http_fetch",
  "content_status": "ok",
  "data": {
    "title": "Email sender guidelines - Gmail Help",
    "content_markdown": "... Keep spam rates reported in [Postmaster Tools](https://gmail.com/postmaster) below 0.10% and avoid ever reaching a spam rate of 0.30% or higher. ...",
    "fetched_at": "2026-12-28T21:39:48Z",
    "find": { "term": "below 0.10%", "count": 1, "searched_chars": 28680 }
  }
}
```

### Read the count

| `data.find.count` | Meaning | Next step |
|---|---|---|
| 1 or more | The text is on the page. `content_markdown` holds up to three excerpts around it | Read the excerpt: the words can be there with a different meaning |
| 0 | The text is not in what was read | Go through the checks below before reporting it as missing |
| `null` | The tool could not tell. `data.find.reason` says why, for example a blocked page or a PDF read in part | Record "unverified", not "missing" |

A page that does not exist returns an error instead of a count.

### Before you trust a 0

- **Quotation marks and apostrophes.** Pages often use curly ones, and a straight `'` or `"` does not match them. Search for a run of words between the marks.
- **Archived copy.** If the live page can't be read, a Wayback Machine copy may answer. `mode_used` is then `archive` and `note` gives the date it was saved. Over REST, `"skip_archive": true` turns this off.
- **Menus and footers.** The check covers the main content. Over REST, `"content_scope": "full"` includes the rest of the page.
- **JavaScript pages.** Over MCP a browser opens when the page needs one. Over REST, send `"render": "auto"`.
- **Long PDFs.** The first 50 pages are read. Send `pages`, such as `"51-100"`, for the others.
- **Images.** Text inside an image is not read.

## Common Agent Operations

### Verify the quoted signal before a cold email goes out

The source test in the `cold-email` skill asks you to open the URL and find the exact words. For each row of the lead sheet:

```text
read(urls="<signal_url>", find="<signal_quote>")
```

Keep the line on 1 or more. On 0, cut it or find a new signal. On `null`, open the page yourself. A job post that has been taken down returns an error or no match, so run this close to the send date.

### Find pages that still state an old price or claim

After a price change, plan rename, or retired feature, run the old wording against each address in your fact list (docs, blog posts, comparison pages, partner listings):

```text
read(urls="https://example.com/blog/launch", find="$49")
read(urls="https://example.com/docs/billing", find="$49")
```

Log the address, the count, the excerpt, and `fetched_at`. Then run the new wording to find pages that state neither.

### Check a statistic or quote against its source

Before publishing, search the cited page for the number or the quoted words, and keep the excerpt with the draft. This also applies before writing that a competitor's page "doesn't mention" something.

### Read a page or search the web

```text
read(urls="https://example.com/pricing", question="what does the annual plan include")
search(query="newsletter platform pricing", read_pages=3)
```

`question` returns the matching passages from the page, not a written answer. [Exa](exa.md), [Firecrawl](firecrawl.md) and [Parallel](parallel.md) also cover search and page reading.

## Cost

- 1 credit per page, 3 when a browser opened it, 2 for each started 50 pages of a PDF
- 0 for a repeat read of the same page within about 5 minutes, and for a page with nothing to read
- `dry_run: true` returns the price and runs nothing
- The free plan has 1,000 credits a month. Plans are on [clawifi.dev/pricing](https://clawifi.dev/pricing)

## Limits

- One address per exact-text check. A list of 50 pages is 50 calls.
- No fuzzy or case-insensitive matching.
- Requests at once depend on the plan (2 on Free).
- Follow the sales-outbound rules in [REGISTRY.md](../REGISTRY.md): use it on public pages, not on LinkedIn profiles or Google Maps.

## When It Fits

- Checking many quotes, prices, or claims against their pages, where "not there" and "couldn't read it" need different handling
- Pages that need JavaScript, and PDFs, where a plain download misses the text

For one or two pages, open them and use the browser's own find. For static HTML, `curl -s <url> | grep -F "<text>"` is free. To be alerted when a page changes, use a page monitor instead of repeated checks.

## Relevant Skills

- cold-email
- prospecting
- ai-seo
- competitors
- copy-editing
- public-relations
