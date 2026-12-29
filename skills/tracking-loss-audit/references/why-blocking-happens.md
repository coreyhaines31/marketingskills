# Why these requests are blocked, with sources

Every claim here was verified against the primary source rather than a vendor
blog. The vendor material on this topic is unreliable in a specific direction:
it overstates what a first-party proxy achieves.

## Filter rules are matched on three things

**Hostname.** `||googletagmanager.com^` (EasyPrivacy) carries no `$third-party`
option, so it is blanket — it matches even when the request is first-party.

**Path.** `/gtm.js`, `/g/collect?`, `/li.lms-analytics/insight.min.js`,
`||redditstatic.com^/ads/pixel.js`. Host-independent: moving the file to your
own domain changes nothing if the path survives.

**Query.** `?v=2&tid=G-$~third-party` is the one that defeats same-origin GA4
proxies. The `$~third-party` option (`$1p` in engine shorthand) means it fires
**only** on first-party requests — it was written specifically to catch proxies.

## First-party versus third-party

uBlock compares the **registrable domain** (eTLD+1, per the Public Suffix List)
of the request against the top-level document's. Subdomains collapse:
`cdn.example.com` is first-party to `www.example.com`. The Public Suffix List
draws the boundary, so `foo.github.io` and `bar.github.io` are third-party to
each other.

There is **no exemption for same-origin requests**. uBlock sees them and judges
them. The only request it does not block is the top-level document itself.

## Why Measurement Protocol tokens cannot be renamed

`/g/collect`, `v=2`, `tid=G-`, `id=GTM-`, `/gtm.js` are the wire format. Google
cannot change them without breaking every GA4 integration in existence, which is
why rules anchored to them stay correct indefinitely.

The consequence for proxies: randomising the host and path while keeping the
query is self-defeating, because the rules anchor to the part you did not
change. A proxy is only genuinely unmatched when **nothing** in the request is
protocol-constant.

## Safari's seven-day cookie cap

From [ITP 2.1](https://webkit.org/blog/8613/intelligent-tracking-prevention-2-1/)
(Feb 2019):

> "With ITP 2.1, all persistent client-side cookies, i.e. persistent cookies
> created through document.cookie, are capped to a seven day expiry."

And decisively:

> "Only cookies created through document.cookie are affected by this change."

The determinant is **how the cookie was created**, not whether script can read
it. WebKit's
[Full Third-Party Cookie Blocking](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)
(Mar 2020) lists what the seven-day rule covers — IndexedDB, LocalStorage, Media
keys, SessionStorage, Service Worker registrations and cache. Server-set cookies
do not appear, and the post never mentions `Set-Cookie`.

So a `Set-Cookie` from the origin is not capped; a `document.cookie` write is.
This is why `_fbc` written by Meta's pixel decays after a week while the same
value set by a server does not.

## CNAME cloaking

From [CNAME Cloaking and Bounce Tracking Defense](https://webkit.org/blog/11338/cname-cloaking-and-bounce-tracking-defense/)
(Nov 2020):

> "ITP now caps the expiry of cookies set in so-called third-party CNAME-cloaked
> HTTP responses to 7 days."

WebKit defines third-party cloaking as a first-party subresource resolving
through a CNAME that differs from the first-party domain **and** differs from the
top frame host's own CNAME. Their decision table:

| Setup | Capped? |
|---|---|
| Subdomain CNAME'd to a different host | 7-day cap |
| Resolves through the same infrastructure as the top frame | No cap |

uBlock on **Firefox** additionally resolves the CNAME via `browser.dns` and
re-judges the request against its lists. **Chrome has no such API**, so uBlock
cannot uncloak there — the same configuration gets a different outcome per
browser.

## Why four filter lists

uBlock Origin enables EasyList, EasyPrivacy, its own filters, and Peter Lowe's
list by default. Checking one understates blocking badly:

- LinkedIn's Insight script is caught by a uBlock **path** rule, not a host rule
- Reddit's pixel likewise
- `||ads.linkedin.com^` lives in Peter Lowe's list, not either EasyList

A verdict drawn from EasyPrivacy alone is wrong often enough to be worse than no
verdict.

## Why the matcher is restricted, and verified against an engine

Filter syntax has options, anchors, wildcards, regex forms, domain scoping and
first/third-party logic. Getting it wrong is easy in both directions. Two real
examples from building this:

- Grepping the lists for `||snap.licdn.com^` found nothing and suggested
  LinkedIn's Insight script was unblocked. It is blocked — by the path rule
  `/li.lms-analytics/insight.min.js`.
- Ignoring the `domain=` option applied every scoped unblock rule everywhere.
  The lists carry rules like
  `@@||googletagmanager.com/gtm.js$domain=aliexpress.com|...`, so treating the
  scope as absent silently unblocked Google Tag Manager for the whole web, and
  turned the single most important finding in the audit into "allowed".

`scripts/matcher.mjs` therefore implements only the forms it can match exactly
and **skips and counts** the rest, reporting the share so a verdict comes with
its coverage. Findings are a floor rather than a complete list, which is the
safe direction: a missed block is a gap in a report, an invented one is a false
claim about someone's site.

`scripts/verify-matcher.mjs` compares it against `@ghostery/adblocker`, the
engine behind Ghostery, across 27 URLs covering each vendor, several
same-origin proxy shapes, and cases that must not be reported. Current status:
27/27 agreement, zero false positives. The engine is a development-time oracle
and is not a dependency of the audit.

Every finding quotes the rule verbatim, so any of them can be checked by hand
against the published lists.
