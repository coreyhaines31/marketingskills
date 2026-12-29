#!/usr/bin/env node
// Fail when a relative markdown link or image points at a file that does not exist.
//
//   node scripts/check-markdown-links.mjs               # check this repo
//   node scripts/check-markdown-links.mjs --root <dir>  # check another checkout
//
// Scans markdown (.md, .markdown, .mdx) under skills/, tools/, docs/, evals/, .github/
// and the root-level markdown files (README.md, CONTRIBUTING.md, AGENTS.md, ...).
// Skips fenced code blocks and inline code spans. Links to absolute URLs (https:,
// mailto:, ...), site-root paths (/...), protocol-relative URLs (//...) and pure anchors
// (#...) are ignored. Targets are resolved relative to the file that holds the link,
// with any #fragment or ?query removed and percent-escapes decoded. Reference-style
// definitions ([label]: path) are checked too.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { resolve, dirname, relative, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const rootIdx = process.argv.indexOf("--root");
const ROOT = rootIdx > -1 ? resolve(process.argv[rootIdx + 1] ?? ".") : resolve(HERE, "..");

const MARKDOWN = new Set([".md", ".markdown", ".mdx"]);
const SCAN_DIRS = ["skills", "tools", "docs", "evals", ".github"];
const SKIP_DIRS = new Set([".git", "node_modules", "dist"]);

if (!existsSync(ROOT) || !statSync(ROOT).isDirectory()) {
  console.error(`check-markdown-links: not a directory: ${ROOT}`);
  process.exit(2);
}

function collectMarkdown() {
  const seen = new Set();
  const files = [];
  const add = (abs) => {
    if (!seen.has(abs)) {
      seen.add(abs);
      files.push(abs);
    }
  };
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const abs = resolve(dir, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (entry.isFile() && MARKDOWN.has(extname(entry.name).toLowerCase())) add(abs);
    }
  };
  for (const entry of readdirSync(ROOT, { withFileTypes: true })) {
    if (entry.isFile() && MARKDOWN.has(extname(entry.name).toLowerCase())) add(resolve(ROOT, entry.name));
  }
  for (const dir of SCAN_DIRS) {
    const abs = resolve(ROOT, dir);
    if (existsSync(abs) && statSync(abs).isDirectory()) walk(abs);
  }
  return files.sort((a, b) => relative(ROOT, a).localeCompare(relative(ROOT, b)));
}

// Blank out inline code spans while keeping the line length, so offsets stay valid.
function stripInlineCode(line) {
  const chars = [...line];
  let i = 0;
  while (i < line.length) {
    if (line[i] !== "`" || (i > 0 && line[i - 1] === "\\")) {
      i++;
      continue;
    }
    let runEnd = i;
    while (runEnd < line.length && line[runEnd] === "`") runEnd++;
    const ticks = runEnd - i;
    let scan = runEnd;
    let closeEnd = -1;
    while (scan < line.length) {
      if (line[scan] === "`") {
        let end = scan;
        while (end < line.length && line[end] === "`") end++;
        if (end - scan === ticks) {
          closeEnd = end;
          break;
        }
        scan = end;
      } else {
        scan++;
      }
    }
    if (closeEnd === -1) {
      i = runEnd;
      continue;
    }
    for (let p = i; p < closeEnd; p++) chars[p] = " ";
    i = closeEnd;
  }
  return chars.join("");
}

const isEscaped = (line, at) => {
  let slashes = 0;
  for (let p = at - 1; p >= 0 && line[p] === "\\"; p--) slashes++;
  return slashes % 2 === 1;
};

// Parse a markdown destination that starts just after "(". Returns { dest, end } where
// `end` is the index after the closing ")", or null when the link is not closed on this line.
function parseDestination(line, start) {
  let p = start;
  while (line[p] === " " || line[p] === "\t") p++;
  if (line[p] === "<") {
    const close = line.indexOf(">", p + 1);
    if (close === -1) return null;
    const dest = line.slice(p + 1, close);
    const rest = line.indexOf(")", close + 1);
    return rest === -1 ? null : { dest, end: rest + 1 };
  }
  const destStart = p;
  let depth = 0;
  while (p < line.length) {
    const c = line[p];
    if (c === "\\") {
      p += 2;
      continue;
    }
    if (c === "(") {
      depth++;
      p++;
      continue;
    }
    if (c === ")") {
      if (depth === 0) return { dest: line.slice(destStart, p), end: p + 1 };
      depth--;
      p++;
      continue;
    }
    if (/\s/.test(c) && depth === 0) break;
    p++;
  }
  // A title or whitespace can follow the destination before the closing ")".
  const close = line.indexOf(")", p);
  if (close === -1) return null;
  return { dest: line.slice(destStart, Math.min(p, close)), end: close + 1 };
}

function isExternal(dest) {
  if (!dest) return true;
  if (dest.startsWith("#") || dest.startsWith("/")) return true;
  return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(dest);
}

function checkLine(rawLine, file, lineNumber, report) {
  const line = stripInlineCode(rawLine);

  // Reference-style definition: [label]: destination
  const def = /^ {0,3}\[([^\]]+)\]:\s*(.*)$/.exec(line);
  if (def && !def[1].startsWith("^")) {
    let rest = def[2].trim();
    let dest;
    if (rest.startsWith("<")) {
      const close = rest.indexOf(">");
      dest = close === -1 ? rest.slice(1) : rest.slice(1, close);
    } else {
      dest = rest.split(/\s+/)[0];
    }
    if (dest) checkTarget(dest, file, lineNumber, report);
    return;
  }

  let pos = 0;
  while (pos < line.length) {
    const marker = line.indexOf("](", pos);
    if (marker === -1) break;
    const open = line.lastIndexOf("[", marker);
    if (open === -1 || isEscaped(line, marker)) {
      pos = marker + 2;
      continue;
    }
    const parsed = parseDestination(line, marker + 2);
    if (!parsed) {
      pos = marker + 2;
      continue;
    }
    checkTarget(parsed.dest.trim(), file, lineNumber, report);
    pos = parsed.end;
  }
}

function checkTarget(dest, file, lineNumber, report) {
  if (isExternal(dest)) return;
  const pathPart = dest.split("#")[0].split("?")[0];
  if (!pathPart) return;
  report.checked++;
  let decoded = pathPart;
  try {
    decoded = decodeURIComponent(pathPart);
  } catch {
    // Keep the raw target so the broken-link message shows what was written.
  }
  const resolved = resolve(dirname(file), decoded);
  if (!existsSync(resolved)) {
    report.broken.push({ file, line: lineNumber, target: dest });
  }
}

function main() {
  const files = collectMarkdown();
  const report = { checked: 0, broken: [] };
  for (const file of files) {
    const text = readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
    const lines = text.split("\n");
    let fence = null;
    lines.forEach((line, index) => {
      const opening = /^ {0,3}(`{3,}|~{3,})/.exec(line);
      if (fence) {
        const closing = new RegExp(`^ {0,3}${fence.char}{${fence.length},}\\s*$`);
        if (closing.test(line)) fence = null;
        return;
      }
      if (opening) {
        fence = { char: opening[1][0] === "`" ? "`" : "~", length: opening[1].length };
        return;
      }
      checkLine(line, file, index + 1, report);
    });
  }

  if (report.broken.length) {
    for (const b of report.broken) {
      const rel = relative(ROOT, b.file).split(sep).join("/");
      console.error(`${rel}:${b.line}: broken relative link "${b.target}"`);
    }
    console.error(`\n${report.broken.length} broken relative link(s) in ${files.length} markdown file(s).`);
    return 1;
  }
  console.log(`✓ ${files.length} markdown file(s) checked: ${report.checked} relative links resolve`);
  return 0;
}

process.exitCode = main();
