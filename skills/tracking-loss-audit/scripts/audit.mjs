#!/usr/bin/env node
/**
 * Report which of a site's tracking requests an ad blocker refuses, and what
 * measurement each refusal costs.
 *
 * Deliberately absent: a percentage of traffic lost. The share of a site's
 * visitors running a blocker is a property of its audience, not of its markup,
 * and cannot be derived from a page. Tools that print one are guessing. What
 * this reports instead is a count that can be checked -- these requests, these
 * rules -- and a note on how the real figure is obtained.
 */
import { exec as execCb } from "node:child_process";
import { promisify } from "node:util";
import { loadLists } from "./lists.mjs";
import { compile, match, publicSuffixCoverage, registrableDomain } from "./matcher.mjs";
import {
  fetchPage,
  parsePage,
  fetchContainer,
  resolveCname,
  findProxyLoaders,
  fetchProxyLoader,
} from "./discover.mjs";
import {
  classifyUrl,
  protocolTokensIn,
  TRACKED_COOKIES,
  VENDOR_SIGNATURES,
} from "./signatures.mjs";

const exec = promisify(execCb);

function resourceType(url) {
  const u = url.toLowerCase();
  if (/\.js(\?|$)/.test(u) || /\/gtm\.js|\/gtag\/js/.test(u)) return "script";
  if (/\.(gif|png|jpg|svg)(\?|$)/.test(u)) return "image";
  if (/\/collect|\/tr\?|\/track|\/pixel|\/g\/c/.test(u)) return "xhr";
  return "script";
}

async function main() {
  const args = process.argv.slice(2);
  const target = args.find((a) => !a.startsWith("--"));
  const json = args.includes("--json");
  const uaArg = args.find((a) => a.startsWith("--ua="));

  if (!target) {
    console.error("Usage: node audit.mjs <url> [--json] [--ua=<string>]");
    process.exit(2);
  }
  const url = target.startsWith("http") ? target : `https://${target}`;

  const log = json ? () => {} : (...a) => console.log(...a);

  log(`\nAuditing ${url}\n${"=".repeat(60)}`);

  // --- Filter lists -------------------------------------------------------
  const lists = await loadLists();
  const failed = lists.filter((l) => l.error);
  const usable = lists.filter((l) => l.text);
  if (!usable.length) {
    console.error("Could not load any filter list. Check network access.");
    process.exit(1);
  }
  log(`\nFilter lists (${usable.length}/${lists.length} loaded):`);
  for (const l of lists) {
    log(`  ${l.error ? "!" : "-"} ${l.name}: ${l.error || `${l.lineCount.toLocaleString()} lines`}`);
  }
  const engine = compile(usable);
  log(
    `  compiled ${engine.total.toLocaleString()} rules, ` +
      `${engine.skipped.toLocaleString()} in forms this matcher does not implement ` +
      `(${((engine.skipped / engine.total) * 100).toFixed(1)}%)`,
  );

  // --- Page ---------------------------------------------------------------
  let page;
  try {
    page = await fetchPage(url, { ua: uaArg ? uaArg.slice(5) : undefined });
  } catch (err) {
    console.error(`\nCould not fetch ${url}: ${err?.message || err}`);
    process.exit(1);
  }
  if (page.status >= 400) {
    console.error(`\n${url} returned HTTP ${page.status}. Nothing to audit.`);
    process.exit(1);
  }
  const parsed = parsePage(page.html, page.finalUrl);
  log(`\nPage: HTTP ${page.status}, ${page.html.length.toLocaleString()} bytes`);
  if (page.finalUrl !== url) log(`  redirected to ${page.finalUrl}`);
  log(`  ${parsed.scripts.length} script tags, ${parsed.gtmIds.length} GTM container(s), ` +
      `${parsed.ga4Ids.length} GA4 id(s), ${parsed.adwordsIds.length} Google Ads id(s)`);

  if (!parsed.scripts.length && !parsed.gtmIds.length && page.html.length < 50000) {
    log(`\n  NOTE: little markup and no tags found. This is often a client-rendered`);
    log(`  app that injects its tags after hydration, which a static fetch cannot see.`);
  }

  // --- Containers ---------------------------------------------------------
  const containers = [];
  for (const id of parsed.gtmIds) {
    const c = await fetchContainer(id);
    containers.push(c);
    log(`\nContainer ${id}: ${c.error ? c.error : `${c.bytes.toLocaleString()} bytes, ` +
      `${c.endpoints.length} external endpoint(s)`}`);
  }

  // --- Proxy loaders -------------------------------------------------------
  // A same-origin loader is the one place a proxied setup has to name the paths
  // it will post to. Without this step the audit calls such a site clean, which
  // is a false negative on exactly the setup it most needs to flag.
  const pageOriginEarly = new URL(page.finalUrl).origin;
  const loaderUrls = findProxyLoaders(parsed.scripts, pageOriginEarly);
  const loaders = [];
  for (const lu of loaderUrls) {
    const l = await fetchProxyLoader(lu);
    loaders.push(l);
    log(`\nSame-origin loader ${new URL(lu).pathname.slice(0, 48)}...`);
    log(`  ${l.error || l.skipped || `${l.bytes.toLocaleString()} bytes, ${l.paths.length} collection path(s)`}`);
  }

  // --- Candidate requests --------------------------------------------------
  const candidates = new Map();
  const add = (u, origin) => {
    if (!u || candidates.has(u)) return;
    try {
      new URL(u);
    } catch {
      return;
    }
    candidates.set(u, origin);
  };
  for (const s of parsed.scripts) add(s, "script tag in page");
  for (const u of parsed.inlineUrls) add(u, "named in page source");
  for (const id of parsed.gtmIds) add(`https://www.googletagmanager.com/gtm.js?id=${id}`, "GTM loader");
  for (const id of parsed.ga4Ids) {
    add(`https://www.googletagmanager.com/gtag/js?id=${id}`, "gtag.js loader");
    add(`https://www.google-analytics.com/g/collect?v=2&tid=${id}&en=page_view`, "GA4 collection");
  }
  for (const c of containers) for (const e of c.endpoints) add(e, `tag inside ${c.gtmId}`);

  // The collection URLs a proxy loader will build. The path comes from the
  // loader; the query comes from the Measurement Protocol, which fixes v=2 and
  // tid= for every GA4 request -- a proxy omitting them would not work at all.
  // Marked inferred rather than observed, because this audit did not watch the
  // browser send one.
  const inferred = new Set();
  for (const l of loaders) {
    for (const p of l.paths) {
      for (const gid of parsed.ga4Ids.length ? parsed.ga4Ids : ["G-XXXXXXXXXX"]) {
        const built = `${pageOriginEarly}${p}?v=2&tid=${gid}&en=page_view`;
        inferred.add(built);
        add(built, "inferred from same-origin loader");
      }
    }
  }

  // --- Match ---------------------------------------------------------------
  const pageOrigin = new URL(page.finalUrl).origin;
  const findings = [];
  for (const [candidate, origin] of candidates) {
    const type = resourceType(candidate);
    let hit;
    try {
      hit = match(engine, { url: candidate, type, sourceUrl: page.finalUrl });
    } catch {
      continue;
    }
    if (!hit) continue;
    const sig = classifyUrl(candidate);
    const ruleText = hit.rule;
    findings.push({
      url: candidate,
      origin,
      type,
      rule: ruleText,
      list: hit.list,
      vendor: sig?.label ?? null,
      loses: sig?.loses ?? null,
      severity: sig?.severity ?? "unclassified",
      inferred: inferred.has(candidate),
      firstParty:
        registrableDomain(new URL(candidate).hostname) ===
        registrableDomain(new URL(pageOrigin).hostname),
    });
  }

  const order = { critical: 0, high: 1, medium: 2, unclassified: 3 };
  findings.sort((a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9));

  // --- Same-origin proxies -------------------------------------------------
  // Inferred findings are kept out of the headline count. One proxy carrying
  // `v=2&tid=G-` across twenty paths is one fact about that proxy, not twenty
  // blocked requests, and counting it twenty times would overstate the finding
  // in precisely the way this tool exists to avoid.
  const observed = findings.filter((f) => !f.inferred);
  const inferredFindings = findings.filter((f) => f.inferred);

  const proxyGroups = new Map();
  for (const f of findings.filter((f) => f.firstParty)) {
    const key = f.rule || "(unknown rule)";
    if (!proxyGroups.has(key)) {
      proxyGroups.set(key, {
        rule: key,
        list: f.list,
        inferred: f.inferred,
        matchedOnPath: false,
        // Only the tokens the rule itself is written against. A rule that
        // matched on a path happens to sit on a URL carrying `v=2`, and saying
        // it "matches on v=2" would be a plain misstatement of the evidence.
        tokens: protocolTokensIn(f.url).filter((t) =>
          (f.rule || "").toLowerCase().includes(t.token.toLowerCase().replace(/[/]/g, "")) ||
          (f.rule || "").toLowerCase().includes(t.token.toLowerCase()),
        ),
        matchedOnPath: !protocolTokensIn(f.url).some((t) =>
          (f.rule || "").toLowerCase().includes(t.token.toLowerCase()),
        ),
        paths: [],
      });
    }
    const g = proxyGroups.get(key);
    g.paths.push(new URL(f.url).pathname);
    if (!f.inferred) g.inferred = false;
  }
  const proxied = [...proxyGroups.values()];

  // --- Cookies -------------------------------------------------------------
  const serverSet = new Set(
    page.setCookie.map((c) => c.split("=")[0].trim()).filter(Boolean),
  );
  const cookieFindings = TRACKED_COOKIES.filter((c) => page.html.includes(c.name)).map((c) => ({
    ...c,
    serverSet: serverSet.has(c.name),
  }));

  // --- CNAME ---------------------------------------------------------------
  // Only subdomains that actually serve tracking. Every site has an `app.` or
  // `docs.` host pointing at a CDN or a help-centre vendor, and reporting those
  // as cloaked tracking is a false positive that costs the whole report its
  // credibility with the one reader who knows their own DNS.
  const trackingHosts = new Set(
    [
      ...parsed.scripts,
      ...findings.map((f) => f.url),
      ...loaders.map((l) => l.url),
    ]
      .map((u) => {
        try {
          return new URL(u).hostname;
        } catch {
          return null;
        }
      })
      .filter(Boolean),
  );
  const subdomains = [...trackingHosts].filter(
    (h) =>
      registrableDomain(h) === registrableDomain(new URL(pageOrigin).hostname) &&
      h !== new URL(pageOrigin).hostname,
  );
  const cnames = [];
  for (const h of subdomains) {
    const target = await resolveCname(h, { exec });
    if (target) cnames.push({ host: h, target });
  }

  if (json) {
    console.log(JSON.stringify({
      url: page.finalUrl, lists: lists.map(({ text, ...l }) => l),
      containers: containers.map(({ endpoints, ...c }) => ({ ...c, endpointCount: endpoints.length })),
      checked: candidates.size, observedCount: observed.length,
      inferredCount: inferredFindings.length,
      findings: observed, inferred: inferredFindings, proxied,
      cookies: cookieFindings, cnames,
    }, null, 2));
    return;
  }

  // --- Report --------------------------------------------------------------
  log(`\n${"=".repeat(60)}\nBLOCKED REQUESTS: ${observed.length} of ${candidates.size - inferred.size} observed\n`);
  if (!observed.length) {
    log("  Nothing matched. Either this site carries no recognised tracking, or");
    log("  its tags are injected client-side where a static fetch cannot see them.");
  }
  for (const f of observed) {
    log(`  [${f.severity}] ${f.vendor || new URL(f.url).hostname}`);
    log(`    ${f.url.length > 88 ? f.url.slice(0, 88) + "..." : f.url}`);
    log(`    blocked by: ${f.rule}${f.list ? `  (${f.list})` : ""}`);
    if (f.inferred) {
      log(`    inferred: path from the same-origin loader, query fixed by the`);
      log(`              Measurement Protocol. Confirm in devtools before quoting.`);
    }
    if (f.firstParty) log(`    NOTE: this is a FIRST-PARTY request and is blocked anyway.`);
    if (f.loses) log(`    you lose: ${f.loses}`);
    log("");
  }

  if (proxied.length) {
    log(`${"-".repeat(60)}\nSAME-ORIGIN PROXY, STILL BLOCKED\n`);
    log("  Moving a tag to your own domain did not help here. The rules that catch");
    log("  these are anchored to protocol tokens rather than to a hostname.\n");
    for (const g of proxied) {
      log(`  Rule: ${g.rule}${g.list ? `  (${g.list})` : ""}`);
      for (const t of g.tokens) log(`    matches on "${t.token}" -- ${t.what}`);
      if (!g.tokens.length) {
        log(`    matches on the request path, not a query token.`);
      }
      log(`    affects ${g.paths.length} collection path(s) on your own domain:`);
      for (const path of g.paths.slice(0, 6)) log(`      ${path}`);
      if (g.paths.length > 6) log(`      ... and ${g.paths.length - 6} more`);
      if (g.inferred) {
        log(`    Inferred: paths read from the same-origin loader, query fixed by`);
        log(`    the Measurement Protocol. Open devtools and confirm before quoting.`);
      }
      log("");
    }
    log("  These tokens are part of the wire protocol, so they cannot be renamed");
    log("  without breaking the vendor's own integration. A proxy that keeps them");
    log("  stays matchable no matter which host or path it is served from.\n");
  }

  if (cookieFindings.length) {
    log(`${"-".repeat(60)}\nCOOKIE LIFETIME\n`);
    for (const c of cookieFindings) {
      log(`  ${c.name} (${c.owner}) -- ${c.serverSet ? "set by the server" : "written by script"}`);
      if (!c.serverSet) {
        log(`    Safari caps this at 7 days (ITP 2.1: cookies created through`);
        log(`    document.cookie are capped; server Set-Cookie is not).`);
      }
      log(`    ${c.why}`);
      log("");
    }
  }

  if (cnames.length) {
    log(`${"-".repeat(60)}\nCNAME-CLOAKED SUBDOMAINS\n`);
    for (const c of cnames) {
      log(`  ${c.host} -> ${c.target}`);
      log(`    Looks first-party by URL, resolves elsewhere. uBlock on Firefox`);
      log(`    resolves the CNAME and re-judges against its lists; WebKit caps`);
      log(`    cookies from such a response at 7 days unless the target matches`);
      log(`    the top frame's own CNAME.`);
      log("");
    }
  }

  log(`${"=".repeat(60)}\nHOW MUCH TRAFFIC THIS COSTS\n`);
  log("  This audit does not estimate that, because a page cannot tell you what");
  log("  share of its visitors run a blocker -- that varies by audience, by an");
  log("  order of magnitude between a developer tool and a retail brand.");
  log("");
  log("  The number is only measurable from the document path: count the page");
  log("  loads your server actually served, count the ones your tag reported,");
  log("  and the gap is your real loss. Anything downstream of script execution");
  log("  cannot see the page loads where the script never ran, so it cannot");
  log("  know what it is missing.");
  log(`\n${"-".repeat(60)}\nSources and assumptions\n`);
  log(`  Filter lists: ${usable.map((l) => l.name).join(", ")}`);
  log(`  Fetched or read from cache on ${new Date().toISOString().slice(0, 10)}.`);
  log(`  ${engine.total.toLocaleString()} rules compiled; ${engine.skipped.toLocaleString()} ` +
      `(${((engine.skipped / engine.total) * 100).toFixed(1)}%) use rule forms this`);
  log(`  matcher does not implement and were skipped, so findings are a floor`);
  log(`  rather than a complete list.`);
  const psl = publicSuffixCoverage();
  if (psl.hostnamesOutsideList) {
    log(`  ${psl.hostnamesOutsideList} hostname(s) fell outside the embedded public-suffix`);
    log(`  list, so first-party determination for those is approximate.`);
  }
  if (containers.length) {
    log(`  Container inventory read from ${containers.length} public GTM container(s).`);
  }
  if (loaders.some((l) => l.paths.length)) {
    log(`  Proxy collection paths read from the site's own same-origin loader;`);
    log(`  the query string is assumed to follow the Measurement Protocol.`);
  }
  log(`  Static fetch only: tags injected after consent opt-in or by client-side`);
  log(`  routing are not visible here.`);
  if (failed.length) log(`  ${failed.length} filter list(s) failed to load; findings may be incomplete.`);
  log("");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
