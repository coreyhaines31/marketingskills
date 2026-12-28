/**
 * Find what a page loads, without running a browser.
 *
 * A headless browser would be more complete, but it is a heavy dependency for
 * a tool meant to be run once against a site someone operates. The gap is
 * named in the report rather than hidden: tags injected by a consent manager
 * after opt-in, or by client-side routing, are invisible here.
 */

const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/**
 * Fetch a page as a browser would see it.
 *
 * The browser User-Agent is for fidelity, not evasion: a site that serves
 * different markup to automated clients would otherwise produce an audit of
 * markup no visitor ever receives. Override it with --ua when auditing a site
 * whose operator would rather see the tool identify itself.
 */
export async function fetchPage(url, { fetchImpl = fetch, ua = BROWSER_UA } = {}) {
  const res = await fetchImpl(url, {
    redirect: "follow",
    headers: { "user-agent": ua, accept: "text/html,application/xhtml+xml" },
  });
  const html = await res.text();
  const setCookie =
    typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  return {
    finalUrl: res.url || url,
    status: res.status,
    html,
    setCookie,
    server: res.headers.get("server"),
  };
}

const SCRIPT_SRC_RE = /<script[^>]+src\s*=\s*["']([^"']+)["']/gi;
const GTM_ID_RE = /GTM-[A-Z0-9]{4,10}/g;
const GA4_ID_RE = /\bG-[A-Z0-9]{8,12}\b/g;
const AW_ID_RE = /\bAW-\d{9,12}\b/g;

/** Hostnames and absolute URLs named anywhere in a blob of JS or HTML. */
function urlsIn(text) {
  const out = new Set();
  const re = /https?:\/\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=%-]+/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const cleaned = m[0].replace(/["'\\].*$/, "").replace(/[),;]+$/, "");
    if (cleaned.length > 12) out.add(cleaned);
  }
  return [...out];
}

export function parsePage(html, baseUrl) {
  const scripts = new Set();
  let m;
  while ((m = SCRIPT_SRC_RE.exec(html)) !== null) {
    try {
      scripts.add(new URL(m[1], baseUrl).href);
    } catch {
      // A malformed src is not worth failing the audit over.
    }
  }
  return {
    scripts: [...scripts],
    gtmIds: [...new Set(html.match(GTM_ID_RE) || [])],
    ga4Ids: [...new Set(html.match(GA4_ID_RE) || [])],
    adwordsIds: [...new Set(html.match(AW_ID_RE) || [])],
    inlineUrls: urlsIn(html),
  };
}

/**
 * Read a GTM container's own JavaScript to enumerate the tags it fires.
 *
 * This is the highest-value step in the audit. A container is served publicly
 * to anyone who knows its id, and it names every vendor endpoint it will call
 * -- so a single fetch reveals the whole tag inventory, including tags that
 * fire only on events a crawler would never trigger.
 */
export async function fetchContainer(gtmId, { fetchImpl = fetch } = {}) {
  const url = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
  try {
    const res = await fetchImpl(url, { redirect: "follow" });
    if (!res.ok) return { gtmId, url, error: `HTTP ${res.status}`, endpoints: [] };
    const js = await res.text();
    const endpoints = urlsIn(js).filter((u) => {
      try {
        return new URL(u).hostname !== "www.googletagmanager.com";
      } catch {
        return false;
      }
    });
    return { gtmId, url, bytes: js.length, endpoints: [...new Set(endpoints)] };
  } catch (err) {
    return { gtmId, url, error: String(err?.message || err), endpoints: [] };
  }
}

/**
 * Tagging subdomains that resolve elsewhere by CNAME.
 *
 * WebKit caps cookies from a "third-party CNAME-cloaked" response at 7 days,
 * and uBlock on Firefox resolves the CNAME and re-judges the request against
 * its lists. Both turn on whether the record points off-domain, which is a DNS
 * question rather than anything visible in the page.
 */
export async function resolveCname(hostname, { exec } = {}) {
  if (!exec) return null;
  try {
    const { stdout } = await exec(`dig +short CNAME ${JSON.stringify(hostname)}`);
    const target = stdout.trim().split("\n").filter(Boolean)[0];
    return target ? target.replace(/\.$/, "") : null;
  } catch {
    return null;
  }
}

/**
 * Same-origin scripts that look like a tag proxy's loader.
 *
 * A proxied setup serves its loader from the customer's own domain under an
 * opaque path, so neither the host nor the path is matchable -- and a naive
 * audit therefore reports the proxy as clean. The loader is where the setup
 * stops being invisible: it has to contain the collection paths it will post
 * to, or the browser would not know where to send anything.
 */
export function findProxyLoaders(scripts, pageOrigin) {
  const pageHost = new URL(pageOrigin).hostname;
  const registrable = (h) => h.split(".").slice(-2).join(".");
  return scripts.filter((s) => {
    let u;
    try {
      u = new URL(s);
    } catch {
      return false;
    }
    if (registrable(u.hostname) !== registrable(pageHost)) return false;
    const segments = u.pathname.split("/").filter(Boolean);
    if (!segments.length) return false;
    // An opaque segment: long, mixed case or digits, and not a readable word.
    const opaque = segments.some(
      (seg) => seg.length >= 16 && /[A-Za-z]/.test(seg) && /[0-9_-]|[A-Z]/.test(seg),
    );
    const noExtension = !/\.(js|mjs|cjs)$/.test(u.pathname);
    return opaque || (noExtension && segments.length > 1);
  });
}

/**
 * Collection paths named inside a proxy loader.
 *
 * Tight on purpose. An earlier, looser pattern matched "activity" inside an
 * application's own `/api/v2/account/activity-logs`, and the audit then
 * appended Measurement Protocol parameters to it and reported a blocked
 * request nobody's browser will ever make. Inventing evidence is worse than
 * missing some, so these are the real collection shapes only.
 */
const COLLECTION_HINT =
  /(^|\/)(g|a|ag|ga|gs|as|mc|rmkt)\/(collect|c|d)(\/|$)|\/collect(\/|$|\?)|\/ccm\/(collect|conversion|form-data)|\/ddm\/activity|\/measurement\/conversion|\/g\/collect|\/pagead\/|\/activityi(\/|$)/i;

/**
 * Markers that a script is a measurement loader rather than application code.
 *
 * A proxied tag loader is a copy of the vendor's own runtime, so it carries the
 * vendor's vocabulary; a framework bundle served from a hashed path does not.
 * Two independent markers are required, because any one of them can appear by
 * coincidence in a large bundle.
 */
const MEASUREMENT_MARKERS = [/tid=/, /gtm\.js/, /\bgtag\b/, /google-analytics/, /measurement_id|measurementId/, /dataLayer/];

function looksLikeMeasurementLoader(js) {
  return MEASUREMENT_MARKERS.filter((re) => re.test(js)).length >= 2;
}

/** Paths a framework serves its own bundles from, which are never collectors. */
const APP_BUNDLE_PATH = /\/_next\/|\/_nuxt\/|\/static\/chunks\/|\/assets\/index-|\/build\/|\.chunk\./;

export async function fetchProxyLoader(url, { fetchImpl = fetch, maxBytes = 4_000_000 } = {}) {
  if (APP_BUNDLE_PATH.test(new URL(url).pathname)) {
    return { url, skipped: "framework bundle path", paths: [] };
  }
  try {
    const res = await fetchImpl(url, { redirect: "follow" });
    if (!res.ok) return { url, error: `HTTP ${res.status}`, paths: [] };
    const js = await res.text();
    if (js.length > maxBytes) return { url, error: "too large to scan", paths: [] };
    if (!looksLikeMeasurementLoader(js)) {
      return { url, bytes: js.length, skipped: "not a measurement loader", paths: [] };
    }
    const quoted = js.match(/"\/[a-zA-Z0-9/_.-]{2,48}"/g) || [];
    const paths = [
      ...new Set(
        quoted
          .map((q) => q.slice(1, -1))
          .filter((p) => COLLECTION_HINT.test(p))
          .filter((p) => !/\.(js|css|png|svg|woff2?)$/.test(p)),
      ),
    ];
    return { url, bytes: js.length, paths };
  } catch (err) {
    return { url, error: String(err?.message || err), paths: [] };
  }
}
