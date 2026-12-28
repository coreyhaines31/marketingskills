/**
 * The filter lists uBlock Origin enables by default, fetched live and cached.
 *
 * Checking EasyPrivacy alone understates blocking badly: LinkedIn's Insight
 * script is caught by a uBlock path rule, Reddit's pixel by another, and
 * `||ads.linkedin.com^` lives in Peter Lowe's list rather than either EasyList.
 * A verdict drawn from one list is wrong often enough to be worse than no
 * verdict at all, so all four are loaded.
 */
export const DEFAULT_LISTS = [
  { id: "easyprivacy", name: "EasyPrivacy", url: "https://easylist.to/easylist/easyprivacy.txt" },
  { id: "easylist", name: "EasyList", url: "https://easylist.to/easylist/easylist.txt" },
  { id: "ublock", name: "uBlock filters", url: "https://ublockorigin.github.io/uAssets/filters/filters.txt" },
  { id: "plowe", name: "Peter Lowe's list", url: "https://pgl.yoyo.org/adservers/serverlist.php?hostformat=adblockplus" },
];

import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const CACHE_DIR = join(tmpdir(), "tracking-loss-audit-lists");
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

async function cached(id, url, fetchImpl) {
  const path = join(CACHE_DIR, `${id}.txt`);
  try {
    const s = await stat(path);
    if (Date.now() - s.mtimeMs < CACHE_TTL_MS) {
      return { text: await readFile(path, "utf8"), fromCache: true };
    }
  } catch {
    // Not cached yet, or unreadable. Fetch it.
  }
  const res = await fetchImpl(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  const text = await res.text();
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(path, text, "utf8");
  return { text, fromCache: false };
}

/**
 * Load every default list, returning the raw text plus a per-list line index.
 *
 * The index exists so a matched rule can be attributed to the list it came
 * from. The engine reports the rule but not its origin, and "blocked by
 * EasyList" versus "blocked by Peter Lowe's" is the difference between a
 * finding a reader can verify and one they have to take on trust.
 */
export async function loadLists({ fetchImpl = fetch, lists = DEFAULT_LISTS } = {}) {
  const loaded = [];
  for (const list of lists) {
    try {
      const { text, fromCache } = await cached(list.id, list.url, fetchImpl);
      loaded.push({ ...list, text, fromCache, lineCount: text.split("\n").length });
    } catch (err) {
      loaded.push({ ...list, text: "", error: String(err?.message || err), lineCount: 0 });
    }
  }
  return loaded;
}

/**
 * Which list a matched rule came from.
 *
 * The engine prints options in its own shorthand -- `$3p` for `$third-party`,
 * `$1p` for `$~third-party` -- so a literal search for what it printed finds
 * nothing in the source list. Both spellings are tried, and a rule the engine
 * compiled to a regex is not looked up at all, since no literal of it exists.
 */
export function attributeRule(ruleText, loaded) {
  if (!ruleText) return null;
  if (ruleText.startsWith("(?:") || ruleText.startsWith("/^")) return null;
  const spellings = [
    ruleText,
    ruleText.replace(/\$3p\b/g, "$third-party").replace(/\$1p\b/g, "$~third-party"),
    ruleText.replace(/\$3p\b/g, "$third-party,").replace(/\$1p\b/g, "$~third-party,"),
  ];
  for (const list of loaded) {
    if (!list.text) continue;
    for (const spelling of spellings) {
      if (list.text.includes(spelling)) return list.name;
    }
  }
  // The engine also lowercases patterns, so `tid=G-` comes back as `tid=g-`.
  // Case-insensitive search is the last resort rather than the first, because
  // it is the one most likely to attribute a rule to the wrong list.
  for (const list of loaded) {
    if (!list.lower) list.lower = list.text.toLowerCase();
    for (const spelling of spellings) {
      if (list.lower.includes(spelling.toLowerCase())) return list.name;
    }
  }
  return null;
}
