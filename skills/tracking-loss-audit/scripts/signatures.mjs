/**
 * What each tag is, and what measurement is lost when it is blocked.
 *
 * The loss column is the point of the whole audit. "googletagmanager.com is
 * blocked" means nothing to a marketer; "every conversion you report to Google
 * Ads depends on this file loading" is the same fact in terms they act on.
 */
export const VENDOR_SIGNATURES = [
  {
    id: "gtm",
    label: "Google Tag Manager (web container)",
    hostPattern: /(^|\.)googletagmanager\.com$/,
    pathPattern: /\/gtm\.js|\/gtag\/js/,
    loses: "Every tag the container fires. A block here takes out Google Ads, GA4 and any third-party pixel configured inside it, all at once.",
    severity: "critical",
  },
  {
    id: "ga4",
    label: "Google Analytics 4 collection",
    hostPattern: /(^|\.)(google-analytics|analytics\.google)\.com$/,
    pathPattern: /\/g\/collect|\/collect/,
    loses: "Sessions, page views and GA4 conversion events. Google Ads campaigns importing GA4 conversions lose their signal with them.",
    severity: "critical",
  },
  {
    id: "google-ads",
    label: "Google Ads conversion tracking",
    hostPattern: /(^|\.)(googleadservices|doubleclick|googlesyndication)\.(com|net)$/,
    loses: "Conversion attribution and remarketing audiences. Smart Bidding degrades as conversions stop arriving.",
    severity: "critical",
  },
  {
    id: "meta-pixel",
    label: "Meta Pixel",
    hostPattern: /(^|\.)(connect\.facebook\.net|facebook\.com)$/,
    pathPattern: /fbevents\.js|\/tr(\?|$)/,
    loses: "The `_fbc` and `_fbp` browser identifiers, and every standard and custom event. Without a server-side path, Meta receives nothing.",
    severity: "critical",
  },
  {
    id: "linkedin",
    label: "LinkedIn Insight Tag",
    hostPattern: /(^|\.)(snap\.licdn\.com|ads\.linkedin\.com|px\.ads\.linkedin\.com)$/,
    loses: "`li_fat_id`, which is the only identifier LinkedIn's Conversions API can match on for a cold visitor. Lose it and member matching falls back to email alone.",
    severity: "high",
  },
  {
    id: "reddit",
    label: "Reddit Pixel",
    hostPattern: /(^|\.)(redditstatic|reddit)\.com$/,
    pathPattern: /pixel\.js|\/ads\//,
    loses: "Reddit conversion events and audience building.",
    severity: "medium",
  },
  {
    id: "tiktok",
    label: "TikTok Pixel",
    hostPattern: /(^|\.)(analytics\.tiktok\.com|tiktok\.com)$/,
    loses: "`ttclid` and TikTok conversion events.",
    severity: "medium",
  },
  {
    id: "hubspot",
    label: "HubSpot tracking",
    hostPattern: /(^|\.)(hs-analytics|hubspot|hs-scripts|hscollectedforms)\.(net|com)$/,
    loses: "`hubspotutk`, which links a form submission to the visit that produced it. Without it, attribution on the CRM record is blank.",
    severity: "high",
  },
  {
    id: "clarity",
    label: "Microsoft Clarity / UET",
    hostPattern: /(^|\.)(clarity\.ms|bat\.bing\.com)$/,
    loses: "Microsoft Ads conversion tracking and session recordings.",
    severity: "medium",
  },
  {
    id: "segment",
    label: "Segment",
    hostPattern: /(^|\.)(cdn\.segment\.com|api\.segment\.io)$/,
    loses: "Every downstream destination Segment fans out to, so the blast radius is whatever is configured there.",
    severity: "high",
  },
];

/**
 * Protocol tokens that cannot be renamed, so a filter rule anchored to them
 * stays correct forever.
 *
 * This is what separates a proxy that merely moves a request to a first-party
 * host from one that is genuinely unmatched. Google cannot change `v=2` or
 * `tid=G-` without breaking every GA4 property in existence, which is why
 * `?v=2&tid=G-$~third-party` has sat in the lists unchanged for years and
 * catches same-origin proxies as reliably as it catches the direct call.
 */
export const PROTOCOL_TOKENS = [
  { token: "/g/collect", what: "GA4 Measurement Protocol collection path" },
  { token: "v=2", what: "GA4 Measurement Protocol version", requiresAlso: "tid=" },
  { token: "tid=G-", what: "GA4 measurement ID parameter" },
  { token: "id=GTM-", what: "GTM container ID parameter" },
  { token: "/gtm.js", what: "GTM container loader" },
  { token: "/gtag/js", what: "gtag.js loader" },
  { token: "/collect?v=", what: "Measurement Protocol collection" },
];

/** Ad and analytics cookies, and whether a 7-day ITP cap costs you anything. */
export const TRACKED_COOKIES = [
  { name: "_fbc", owner: "Meta", why: "Click identifier from fbclid. The single highest-value match key Meta's CAPI accepts." },
  { name: "_fbp", owner: "Meta", why: "Browser identifier, used when _fbc is absent." },
  { name: "_ga", owner: "Google", why: "GA4 client id. Its loss splits one visitor into many." },
  { name: "_gcl_au", owner: "Google Ads", why: "Conversion linker. Without it, a Google Ads conversion cannot be tied to its click." },
  { name: "li_fat_id", owner: "LinkedIn", why: "Member match key for LinkedIn's Conversions API." },
  { name: "_uetsid", owner: "Microsoft", why: "UET session identifier." },
  { name: "hubspotutk", owner: "HubSpot", why: "Links a form submission to the originating visit." },
  { name: "ttclid", owner: "TikTok", why: "Click identifier for TikTok conversions." },
];

export function classifyUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  for (const sig of VENDOR_SIGNATURES) {
    const hostHit = sig.hostPattern?.test(parsed.hostname);
    if (!hostHit) continue;
    if (sig.pathPattern && !sig.pathPattern.test(parsed.pathname + parsed.search)) continue;
    return sig;
  }
  return null;
}

/** Protocol tokens present in a URL, which is what makes a proxy matchable. */
export function protocolTokensIn(url) {
  const hits = [];
  for (const t of PROTOCOL_TOKENS) {
    if (!url.includes(t.token)) continue;
    if (t.requiresAlso && !url.includes(t.requiresAlso)) continue;
    hits.push(t);
  }
  return hits;
}
