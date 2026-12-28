---
name: tracking-loss-audit
description: "When the user wants to find what ad blockers refuse on a site, or asks why conversions trail the ad platform's count, whether their tracking is blocked, whether a same-origin or server-side proxy actually evades blockers, or why Safari attribution decays after 7 days: the filter rule behind each block and the measurement it costs. For fixing or building tracking, see conversion-tracking. For discrepancy maths, see analytics. For channel credit, see attribution."
metadata:
  version: 1.0.0
---

# Tracking loss audit

Finds which of a site's measurement requests an ad blocker refuses, names the
exact filter rule that refuses each one, and states what measurement is lost
when it fires.

## When to use

- "Why does Google Ads report more conversions than my analytics?"
- "Is my tracking being blocked?"
- "We moved our tags to our own domain / a server-side container. Did that work?"
- "Why does our Safari attribution fall apart after a week?"
- Any request for a pixel, tag, or tracking audit.

## How to run

```bash
node <skill-dir>/scripts/audit.mjs <url>
node <skill-dir>/scripts/audit.mjs <url> --json   # machine-readable
```

No dependencies — Node 18+ and its builtins only. Filter lists are fetched live
and cached in the system temp directory for 12 hours, so the first run is slower
than the rest. Network access is required.

## What it does

1. Fetches the page and extracts script tags, GTM container ids, GA4 and Google
   Ads ids, and any URL named in the source.
2. **Fetches each GTM container's own JavaScript.** A container is public to
   anyone holding its id and names every vendor endpoint it will call, so one
   request reveals the whole tag inventory — including tags that only fire on
   events a crawler would never trigger. This is the highest-value step.
3. **Follows same-origin proxy loaders.** A proxied setup serves its loader from
   the customer's own domain under an opaque path, so neither host nor path is
   matchable and a naive audit calls the site clean. The loader is where it stops
   being invisible: it must name the collection paths it posts to.
4. Matches every discovered request against the four filter lists uBlock Origin
   enables by default: EasyList, EasyPrivacy, uBlock filters, and Peter Lowe's.
   Checking one of them understates blocking badly — LinkedIn's Insight script
   is caught by a uBlock path rule and `||ads.linkedin.com^` lives only in Peter
   Lowe's list.
5. Reports cookie lifetime (script-written cookies are capped at 7 days by
   Safari; server-set ones are not) and CNAME-cloaked tracking subdomains.

## Reading the output

**`BLOCKED REQUESTS`** — requests actually present in the page or its containers.
This is the defensible count.

**`inferred`** — the collection URLs a same-origin proxy will build: path read
from the loader, query fixed by the Measurement Protocol. Reported separately
and never counted in the headline. Confirm in devtools before quoting to anyone.

**`SAME-ORIGIN PROXY, STILL BLOCKED`** — the important section when it appears.
Grouped by rule, because one proxy carrying `v=2&tid=G-` across twenty paths is
one fact about that proxy, not twenty findings.

## Why each block happens

`references/why-blocking-happens.md` has the sourced explanation behind every
check here: how hostname, path and query rules differ, why `$~third-party`
exists and what it catches, why Measurement Protocol tokens cannot be renamed,
and what Safari's seven-day cap actually keys on. Read it before explaining a
finding to anyone — the citations are WebKit's own posts and the published
filter lists, not vendor blogs, which on this topic are unreliable in a
consistent direction.

## The rule this tool exists to respect

**Never state a percentage of traffic lost.** A page cannot tell you what share
of its visitors run a blocker — that is a property of the audience and varies by
an order of magnitude between a developer tool and a retail brand. Every vendor
blog quoting "30–40%" is guessing, and repeating the guess is what gets the
whole report dismissed by the one reader who knows their own numbers.

What can be said: *these specific requests are refused by these specific rules,
and here is what each one carries.* That is checkable in devtools in a minute,
which is why it persuades.

If asked for the real figure, the honest answer is that it is only measurable
from the document path: count the page loads the server actually served, count
the ones the tag reported, and the gap is the loss. Anything downstream of
script execution cannot see the page loads where the script never ran, so it
cannot know what it is missing.

## What it cannot see

- Tags injected after consent opt-in, or by client-side routing. A static fetch
  gets the first document only. When a page yields little markup and no tags,
  the report says so rather than reporting "clean".
- Whether a blocked request would have fired for a given visitor at all.
- Anything behind authentication.

## Matcher coverage

`scripts/matcher.mjs` implements the filter forms it can match exactly —
hostname anchors, literal patterns with wildcards and separators, and the party,
resource-type and `domain=` options. Anything else is **skipped and counted**,
and the run reports the share. Findings are therefore a floor, never a complete
list.

Under-reporting is the deliberate direction: a missed block is a gap, an
invented one is a false claim about someone's site.

`scripts/verify-matcher.mjs` compares it against `@ghostery/adblocker`, the
engine behind Ghostery, on 27 real URLs. Current status: 27/27 agreement, zero
false positives. Run it after changing the matcher:

```bash
npm install --no-save @ghostery/adblocker
node <skill-dir>/scripts/verify-matcher.mjs
```

The engine is a development-time oracle only and is not required to run the
audit.

## Close with sources and assumptions

The script already prints a **Sources and assumptions** block: which lists were
used and when, how many rules were skipped, which findings came from a public
GTM container or an inferred proxy path, and that a static fetch cannot see
consent-gated or client-injected tags. Carry that into any write-up — the
assumptions are what make the findings checkable.

## Interpreting for the user

Lead with the single most expensive finding, not the longest list. A blocked
`googletagmanager.com` takes out every tag in the container at once and matters
more than four separately blocked pixels.

When a same-origin proxy shows up as blocked, that is usually the finding worth
leading with: the user has already paid for a server-side setup and is still
losing the data. Explain *why* — the rule is anchored to a protocol token the
vendor cannot rename, so the proxy's random host and path buy nothing.

Do not pitch a product unless asked what to do about it. The findings are more
persuasive than any recommendation layered on top of them.
