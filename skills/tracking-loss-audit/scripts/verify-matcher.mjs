/**
 * Compare the shipped matcher against @ghostery/adblocker on real URLs.
 *
 * Development-only, and the reason the restricted matcher can be trusted at
 * all. Run it after touching matcher.mjs:
 *
 *   npm install --no-save @ghostery/adblocker
 *   node scripts/verify-matcher.mjs
 *
 * A false positive -- this matcher blocking what the engine allows -- is a
 * defect, because it means the audit would make a claim about someone's site
 * that a real blocker does not support. A false negative is a coverage gap and
 * is reported but tolerated.
 */
import { loadLists } from "./lists.mjs";
import { compile, match } from "./matcher.mjs";

const PAGE = "https://www.example-site.com/";
const CASES = [
  ["https://www.googletagmanager.com/gtm.js?id=GTM-ABCD123", "script"],
  ["https://www.googletagmanager.com/gtag/js?id=G-ABCDEFGHIJ", "script"],
  ["https://www.google-analytics.com/g/collect?v=2&tid=G-ABCDEFGHIJ", "xhr"],
  ["https://connect.facebook.net/en_US/fbevents.js", "script"],
  ["https://www.facebook.com/tr?id=123456&ev=PageView", "image"],
  ["https://snap.licdn.com/li.lms-analytics/insight.min.js", "script"],
  ["https://px.ads.linkedin.com/collect?pid=123", "image"],
  ["https://www.redditstatic.com/ads/pixel.js", "script"],
  ["https://analytics.tiktok.com/i18n/pixel/events.js", "script"],
  ["https://cdn.segment.com/analytics.js/v1/abc/analytics.min.js", "script"],
  ["https://www.clarity.ms/tag/abcdef", "script"],
  ["https://bat.bing.com/bat.js", "script"],
  ["https://js.hs-scripts.com/1234567.js", "script"],
  ["https://googleads.g.doubleclick.net/pagead/viewthroughconversion/123/", "image"],
  ["https://www.googleadservices.com/pagead/conversion/123/", "image"],
  // First-party proxy shapes: the findings that matter most.
  ["https://www.example-site.com/metrics/g/collect?v=2&tid=G-ABCDEFGHIJ", "xhr"],
  ["https://www.example-site.com/a1b2c3d4e5f6/g/collect?v=2&tid=G-ABCDEFGHIJ", "xhr"],
  ["https://www.example-site.com/ccm/collect?v=2&tid=G-ABCDEFGHIJ", "xhr"],
  ["https://www.example-site.com/ag/g/c?v=2&tid=G-ABCDEFGHIJ&en=page_view", "xhr"],
  ["https://metrics.example-site.com/g/collect?v=2&tid=G-ABCDEFGHIJ", "xhr"],
  // Things that must NOT be reported.
  ["https://www.example-site.com/assets/js/a1b2c3d4e5f6.js", "script"],
  ["https://www.example-site.com/a1b2c3d4e5f6/e", "xhr"],
  ["https://www.example-site.com/api/v2/account/activity-logs", "xhr"],
  ["https://www.example-site.com/_next/static/chunks/main.js", "script"],
  ["https://cdn.example-site.com/app.js", "script"],
  ["https://fonts.googleapis.com/css2?family=Inter", "script"],
  ["https://www.example-site.com/", "doc"],
];

const lists = (await loadLists()).filter((l) => l.text);
if (!lists.length) {
  console.error("No filter lists available.");
  process.exit(1);
}
const compiled = compile(lists);
console.log(
  `Compiled ${compiled.total.toLocaleString()} rules, skipped ${compiled.skipped.toLocaleString()} ` +
    `(${((compiled.skipped / compiled.total) * 100).toFixed(1)}% unsupported forms)\n`,
);

let engine = null;
try {
  const mod = await import("@ghostery/adblocker");
  engine = {
    FiltersEngine: mod.FiltersEngine.parse(lists.map((l) => l.text).join("\n")),
    Request: mod.Request,
  };
} catch {
  console.log("@ghostery/adblocker not installed -- printing this matcher's verdicts only.");
  console.log("Install it to run the comparison: npm install --no-save @ghostery/adblocker\n");
}

let agree = 0;
let falsePositive = 0;
let falseNegative = 0;

for (const [url, type] of CASES) {
  const mine = match(compiled, { url, type, sourceUrl: PAGE });
  let theirs = null;
  if (engine) {
    const r = engine.FiltersEngine.match(
      engine.Request.fromRawDetails({ url, type, sourceUrl: PAGE }),
    );
    theirs = r.match ? r.filter?.toString?.() ?? "(matched)" : null;
  }
  const short = url.length > 62 ? url.slice(0, 59) + "..." : url;
  if (!engine) {
    console.log(`${mine ? "BLOCK " : "allow "} ${short}`);
    continue;
  }
  const same = Boolean(mine) === Boolean(theirs);
  if (same) agree++;
  else if (mine && !theirs) falsePositive++;
  else falseNegative++;
  const verdict = same ? "  ok  " : mine ? " FALSE+" : " miss ";
  console.log(`${verdict} ${short}`);
  if (!same) {
    console.log(`        mine:   ${mine ? mine.rule : "(allowed)"}`);
    console.log(`        engine: ${theirs || "(allowed)"}`);
  }
}

if (engine) {
  console.log(
    `\n${agree}/${CASES.length} agree  |  false positives: ${falsePositive}  |  misses: ${falseNegative}`,
  );
  if (falsePositive > 0) {
    console.log("\nFALSE POSITIVES PRESENT -- do not ship. The audit would claim a block");
    console.log("that a real blocker does not make.");
    process.exit(1);
  }
}
