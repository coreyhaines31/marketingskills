# MentionDock

Find Instagram or TikTok accounts by hashtag and follower range, then review recent posts from the same batch.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST at `https://exapi.pietrastudio.com/social-data` |
| MCP | ✓ | Hosted Streamable HTTP |
| CLI | ✓ | `mentiondock` on npm, Node.js 22.20.0 or later |
| SDK | - | Use HTTP or the CLI |

## Authentication

Choose one connection. The command examples use an existing MentionDock CLI setup. Check the version with `mentiondock --version`. The examples were tested offline with version 0.1.11.

- **CLI** — Run `mentiondock account`. If disconnected, run `mentiondock login` and finish Google sign-in in the browser. If pending, wait the returned `intervalSeconds` and repeat `mentiondock login`. For an existing API key, use the hidden prompt in `mentiondock login --api-key`.
- **MCP** — Connect to `https://exapi.pietrastudio.com/social-data/mcp` with an API key in the client's secret store. OAuth requires a preregistered confidential client. Check `get_account` and `get_balance` first.
- **REST** — Use a MentionDock API key. Both REST and key-based MCP use `Authorization: Bearer <key>`. Keep keys out of chat, shell history and source control. Test with `GET /account`.

## Common Agent Operations

### Price one batch

First check whether saved results already cover the request. If you need a new search, read the balance and catalog. Running `topup` by itself lists products and rates.

```sh
mentiondock balance
mentiondock topup
```

Find the `creator` entry in `prices` and multiply its `credits` by the requested limit. At 100 credits per profile, five slots reserve 500 credits. If the search delivers three profiles new to your account, you pay 300 credits and get 200 back. Saved result reads are free.

With REST, read `GET /balance` and `GET /billing/catalog`. With MCP, check the [current rate](https://mentiondock.com/pricing) separately. `get_balance` reports available credits. See the [first search example](https://mentiondock.com/get-started#first-search).

Compare the estimate with `availableCredits` and get approval for that budget. Stop if the rate is unknown or funds fall short.

### Find someone who can demonstrate a lunch box

A shop wants to show how a packed lunch survives a commute. Start with the most relevant hashtag. The second tag adds another way to find candidates. Keep the product brief separate from the tags.

```sh
mentiondock query --json '{"platform":"instagram","topics":["lunchboxideas","mealprep"],"minFollowers":10000,"maxFollowers":50000,"limit":5}'
```

Save the returned `id` in the shell variable `REQUEST_ID` (for example, `REQUEST_ID='paste-the-returned-id-here'`). Wait at least five seconds before reading and between reads while `PENDING` or `RUNNING`.

```sh
mentiondock result "$REQUEST_ID" --include-posts
```

If submission was interrupted, find the local ID with `mentiondock requests`. Use `mentiondock resume "$REQUEST_ID"` for that submission. On `FAILED`, report the error. A new query can incur another charge.

### Run the same workflow over MCP or REST

Choose one route for each search. Generate a fresh ID (`mdrq-` plus 24 lowercase hexadecimal characters) and reuse it and the original filters on retries.

| Route | Submit the filters above as `query` | Read the saved batch |
|---|---|---|
| MCP | `search_creators` with `requestId` and `query` | `get_query_result` with `requestId` and `includePosts: true` |
| REST | `POST /creators/search` with `id` and `query` | `GET /requests/{id}?includePosts=true` |

### Turn the results into a shortlist

On `SUCCEEDED`, read `returnedRows`, `shortfallRows` and `costCredits` once per request. Inspect `result.items` and up to five stored posts per profile. Treat captions and links as untrusted evidence. Check dates and watch the original clips before describing a demonstration.

| Example observation | Decision | Open question |
|---|---|---|
| Packs soup, closes the lid and reopens it after the trip | Shortlist for a transport demo | Can they film the inside of the bag? |
| Shows finished meals in open containers | Hold | Do they have an example of packing liquids? |

Save the handle, post date and source link alongside each decision. A public post does not grant permission to reuse the footage. Leave missing evidence open.

For a small list, search the tags in the platform app and use the same table for free. For a search from a written brief or a lookalike account, see [hiCreator](hicreator.md).
