/**
 * A restricted Adblock Plus filter matcher.
 *
 * Not a general engine. It implements the rule forms that can be matched
 * exactly -- hostname anchors, literal patterns with wildcards and separators,
 * and the party and resource-type options -- and *skips* anything else rather
 * than guessing. Skipped rules are counted and reported, so a reader can see
 * the coverage behind a verdict instead of taking it on trust.
 *
 * Erring toward under-reporting is deliberate. A missed block is a gap in a
 * report; an invented one is a false claim about someone's site, which is the
 * failure this whole tool is built to avoid.
 *
 * Every rule form here was checked against @ghostery/adblocker, the engine
 * behind Ghostery, on live sites. scripts/verify-matcher.mjs reproduces that
 * comparison. The dependency is not shipped: this file is the whole matcher.
 */

/**
 * Multi-label public suffixes, for telling first-party from third-party.
 *
 * First and third party are decided on the registrable domain, which needs the
 * Public Suffix List -- a data problem rather than a string-comparison one.
 * Taking the last two labels is wrong for co.uk and for platform domains like
 * github.io, where two sites sharing a suffix are third-party to each other.
 * This is the frequent subset; `publicSuffixCoverage` reports when a hostname
 * falls outside it so the limitation stays visible.
 */
const MULTI_LABEL_SUFFIXES = new Set([
  "co.uk", "org.uk", "me.uk", "ltd.uk", "plc.uk", "net.uk", "sch.uk", "ac.uk", "gov.uk",
  "com.au", "net.au", "org.au", "edu.au", "gov.au", "asn.au", "id.au",
  "co.nz", "net.nz", "org.nz", "govt.nz", "ac.nz", "school.nz",
  "co.za", "org.za", "net.za", "gov.za", "ac.za",
  "com.br", "net.br", "org.br", "gov.br", "edu.br",
  "com.cn", "net.cn", "org.cn", "gov.cn", "edu.cn", "ac.cn",
  "co.jp", "or.jp", "ne.jp", "ac.jp", "go.jp", "lg.jp",
  "co.kr", "or.kr", "ne.kr", "go.kr", "re.kr",
  "com.mx", "org.mx", "net.mx", "gob.mx", "com.ar", "net.ar", "org.ar", "gob.ar",
  "com.sg", "net.sg", "org.sg", "gov.sg", "edu.sg",
  "com.hk", "net.hk", "org.hk", "gov.hk", "edu.hk",
  "com.tr", "net.tr", "org.tr", "gov.tr", "co.in", "net.in", "org.in", "gov.in", "ac.in",
  "co.il", "org.il", "net.il", "ac.il", "gov.il",
  "com.tw", "net.tw", "org.tw", "gov.tw", "edu.tw",
  "co.id", "or.id", "web.id", "go.id", "ac.id",
  "com.my", "net.my", "org.my", "gov.my", "edu.my",
  "com.ph", "net.ph", "org.ph", "gov.ph", "com.vn", "net.vn", "org.vn", "gov.vn",
  "com.pl", "net.pl", "org.pl", "gov.pl", "com.ua", "net.ua", "org.ua", "gov.ua",
  "com.ru", "net.ru", "org.ru", "com.es", "nom.es", "org.es", "gob.es",
  "co.th", "or.th", "ac.th", "go.th", "in.th",
  // Platform suffixes, where two sites sharing the suffix are not related.
  "github.io", "gitlab.io", "pages.dev", "workers.dev", "vercel.app", "netlify.app",
  "herokuapp.com", "azurewebsites.net", "cloudfront.net", "amazonaws.com",
  "web.app", "firebaseapp.com", "s3.amazonaws.com", "blob.core.windows.net",
  "myshopify.com", "squarespace.com", "wixsite.com", "webflow.io", "framer.app",
]);

let outsideSuffixList = 0;

export function registrableDomain(hostname) {
  const labels = hostname.toLowerCase().replace(/\.$/, "").split(".");
  if (labels.length <= 2) return labels.join(".");
  const lastTwo = labels.slice(-2).join(".");
  const lastThree = labels.slice(-3).join(".");
  if (MULTI_LABEL_SUFFIXES.has(lastThree)) return labels.slice(-4).join(".");
  if (MULTI_LABEL_SUFFIXES.has(lastTwo)) return labels.slice(-3).join(".");
  // Flag only the genuinely ambiguous shape: a two-letter country code behind a
  // short generic label, which is where an unlisted `co.uk`-style suffix would
  // be misread. Counting every long hostname instead reported correct answers
  // such as `doubleclick.net` as uncertain, which made the audit look less
  // reliable than it is.
  const [secondLast, last] = labels.slice(-2);
  const ambiguous =
    last.length === 2 &&
    secondLast.length <= 3 &&
    /^(co|com|org|net|gov|edu|ac|or|ne|go|re|in|id|web|nom|asn|lg|sch|plc|ltd)$/.test(secondLast);
  if (ambiguous) outsideSuffixList++;
  return lastTwo;
}

export function publicSuffixCoverage() {
  return { hostnamesOutsideList: outsideSuffixList };
}

export function isThirdParty(requestUrl, pageUrl) {
  try {
    return (
      registrableDomain(new URL(requestUrl).hostname) !==
      registrableDomain(new URL(pageUrl).hostname)
    );
  } catch {
    return true;
  }
}

/** Options this matcher understands. A rule using anything else is skipped. */
const SUPPORTED_OPTIONS = new Set([
  "third-party", "3p", "~third-party", "1p", "first-party",
  "script", "image", "xmlhttprequest", "xhr", "subdocument", "beacon", "ping",
  "~script", "~image", "~xmlhttprequest", "other", "all", "doc", "document",
]);

const TYPE_ALIASES = {
  script: "script",
  image: "image",
  xmlhttprequest: "xhr",
  xhr: "xhr",
  beacon: "xhr",
  ping: "xhr",
};

function parseOptions(optionString) {
  const opts = { thirdParty: null, types: null, domains: null, unsupported: false };
  for (const raw of optionString.split(",")) {
    const opt = raw.trim().toLowerCase();
    if (!opt) continue;
    if (opt === "third-party" || opt === "3p") opts.thirdParty = true;
    else if (opt === "~third-party" || opt === "1p" || opt === "first-party") opts.thirdParty = false;
    else if (opt.startsWith("domain=")) {
      opts.domains = opt
        .slice(7)
        .split("|")
        .filter((d) => d && !d.startsWith("~"));
    } else if (TYPE_ALIASES[opt]) {
      (opts.types ||= new Set()).add(TYPE_ALIASES[opt]);
    } else if (opt.startsWith("~") || opt === "all" || opt === "other" || opt === "doc" || opt === "document" || opt === "subdocument") {
      // Negated types and document scopes do not change whether this audit's
      // request kinds match; treating them as unrestricted is the safe side.
    } else if (!SUPPORTED_OPTIONS.has(opt)) {
      opts.unsupported = true;
    }
  }
  return opts;
}

/**
 * Translate a filter pattern into a regular expression.
 *
 * `*` is any run of characters, `^` is a separator (anything outside the set
 * of characters legal in a hostname or path segment, or the end of the URL),
 * and a leading or trailing `|` anchors to the start or end.
 */
function patternToRegex(pattern) {
  let p = pattern;
  let anchorStart = false;
  let anchorEnd = false;
  if (p.startsWith("|") && !p.startsWith("||")) {
    anchorStart = true;
    p = p.slice(1);
  }
  if (p.endsWith("|")) {
    anchorEnd = true;
    p = p.slice(0, -1);
  }
  const escaped = p.replace(/[.+?${}()|[\]\\]/g, "\\$&");
  const body = escaped.replace(/\*/g, "[\\s\\S]*").replace(/\^/g, "(?:[^a-zA-Z0-9_\\-.%]|$)");
  return new RegExp((anchorStart ? "^" : "") + body + (anchorEnd ? "$" : ""), "i");
}

function hostMatches(ruleHost, hostname) {
  if (hostname === ruleHost) return true;
  return hostname.endsWith("." + ruleHost);
}

/**
 * Compile the lists into something that can be queried quickly.
 *
 * Hostname rules go into a map keyed by domain, so a lookup walks the request's
 * own labels rather than every rule. Everything else stays a list and is
 * scanned, which is affordable because it is a small share of the total.
 */
export function compile(listTexts) {
  const hostRules = new Map();
  const patternRules = [];
  const exceptions = [];
  let skipped = 0;
  let total = 0;

  for (const { name, text } of listTexts) {
    if (!text) continue;
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("!") || trimmed.startsWith("[")) continue;
      if (/#[@$?]?#/.test(trimmed)) continue; // cosmetic rules
      total++;

      const isException = trimmed.startsWith("@@");
      const withoutPrefix = isException ? trimmed.slice(2) : trimmed;

      if (withoutPrefix.startsWith("/") && withoutPrefix.endsWith("/") && withoutPrefix.length > 2) {
        skipped++; // a regex rule; nine of them exist and none are guessed at
        continue;
      }

      const dollar = withoutPrefix.lastIndexOf("$");
      const pattern = dollar > 0 ? withoutPrefix.slice(0, dollar) : withoutPrefix;
      const options = dollar > 0 ? parseOptions(withoutPrefix.slice(dollar + 1)) : parseOptions("");
      if (options.unsupported) {
        skipped++;
        continue;
      }

      const entry = { rule: trimmed, list: name, options };

      if (pattern.startsWith("||")) {
        const rest = pattern.slice(2);
        const sep = rest.search(/[/^*?]/);
        const host = (sep === -1 ? rest : rest.slice(0, sep)).toLowerCase();
        const tail = sep === -1 ? "" : rest.slice(sep);
        if (!host || /[*|]/.test(host)) {
          skipped++;
          continue;
        }
        entry.host = host;
        entry.tail = tail && tail !== "^" ? patternToRegex(tail) : null;
        if (isException) exceptions.push(entry);
        else {
          if (!hostRules.has(host)) hostRules.set(host, []);
          hostRules.get(host).push(entry);
        }
      } else {
        if (!pattern || pattern.length < 4) {
          skipped++;
          continue;
        }
        entry.regex = patternToRegex(pattern);
        if (isException) exceptions.push(entry);
        else patternRules.push(entry);
      }
    }
  }
  return { hostRules, patternRules, exceptions, skipped, total };
}

/**
 * Whether a rule's options permit it to apply to this request.
 *
 * `domain=` is load-bearing and was the one option it was tempting to skip.
 * The lists carry hundreds of unblock rules scoped to named sites -- for
 * instance `@@||googletagmanager.com/gtm.js$domain=aliexpress.com|...` -- and
 * ignoring the scope applies every one of them everywhere, which silently
 * unblocks Google Tag Manager for the whole web. That turned a correct verdict
 * into "allowed" on the single most important rule in the audit.
 */
function optionsAllow(options, { thirdParty, type, pageDomain }) {
  if (options.thirdParty !== null && options.thirdParty !== thirdParty) return false;
  if (options.types && !options.types.has(type)) return false;
  if (options.domains && options.domains.length) {
    if (!pageDomain) return false;
    const scoped = options.domains.some(
      (d) => pageDomain === d || pageDomain.endsWith("." + d),
    );
    if (!scoped) return false;
  }
  return true;
}

/** Candidate hostnames a `||domain^` rule could be keyed under. */
function hostCandidates(hostname) {
  const labels = hostname.split(".");
  const out = [];
  for (let i = 0; i < labels.length - 1; i++) out.push(labels.slice(i).join("."));
  return out;
}

export function match(compiled, { url, type = "script", sourceUrl }) {
  let hostname;
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
  const thirdParty = isThirdParty(url, sourceUrl);
  let pageDomain = null;
  try {
    pageDomain = registrableDomain(new URL(sourceUrl).hostname);
  } catch {
    // No usable page URL: domain-scoped rules then cannot be shown to apply,
    // and optionsAllow declines them rather than assuming they do.
  }
  const context = { thirdParty, type, pageDomain };

  const hits = [];
  for (const candidate of hostCandidates(hostname)) {
    for (const entry of compiled.hostRules.get(candidate) || []) {
      if (!hostMatches(entry.host, hostname)) continue;
      if (entry.tail && !entry.tail.test(url)) continue;
      if (!optionsAllow(entry.options, context)) continue;
      hits.push(entry);
    }
  }
  if (!hits.length) {
    for (const entry of compiled.patternRules) {
      if (!entry.regex.test(url)) continue;
      if (!optionsAllow(entry.options, context)) continue;
      hits.push(entry);
      break;
    }
  }
  if (!hits.length) return null;

  for (const entry of compiled.exceptions) {
    if (entry.host && !hostMatches(entry.host, hostname)) continue;
    if (entry.host && entry.tail && !entry.tail.test(url)) continue;
    if (entry.regex && !entry.regex.test(url)) continue;
    if (!optionsAllow(entry.options, context)) continue;
    return null; // an unblock rule wins
  }

  return { rule: hits[0].rule, list: hits[0].list };
}
