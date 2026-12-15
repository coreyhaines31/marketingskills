#!/usr/bin/env node
// Fail when a JSON file is invalid or repeats a key inside one object (issue #1171).
//
//   node scripts/check-json-duplicates.mjs            # check every tracked *.json file
//   node scripts/check-json-duplicates.mjs <file>...  # check only these files
//
// JSON.parse keeps the last of two equal keys without complaint, but strict parsers such as
// Codex's reject the file, so a manifest that loads in Claude Code can still fail to install
// elsewhere. This parser follows RFC 8259 and compares keys after decoding escapes, so
// "version" and "\u0076ersion" count as the same key.

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");

const STRING = /"(?:[^"\\\u0000-\u001F]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y;
const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const WHITESPACE = /[ \t\n\r]*/y;

// Returns { duplicates: [{ key, path, at, firstAt }], error: { message, at } | null }, where
// `at` and `firstAt` are character offsets into text.
function findDuplicateKeys(text) {
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  const duplicates = [];
  const fail = (message) => { throw { message, at: i }; };
  const skip = () => { WHITESPACE.lastIndex = i; WHITESPACE.exec(text); i = WHITESPACE.lastIndex; };
  const token = (re, what) => {
    re.lastIndex = i;
    const m = re.exec(text);
    if (!m) fail(`expected ${what}`);
    i = re.lastIndex;
    return m[0];
  };

  const value = (path) => {
    skip();
    const c = text[i];
    if (c === "{") return object(path);
    if (c === "[") return array(path);
    if (c === '"') return token(STRING, "a string");
    for (const word of ["true", "false", "null"]) {
      if (text.startsWith(word, i)) { i += word.length; return; }
    }
    if (c === "-" || (c >= "0" && c <= "9")) return token(NUMBER, "a number");
    fail(i >= text.length ? "unexpected end of input" : `unexpected character ${JSON.stringify(c)}`);
  };

  const object = (path) => {
    i++;
    const seen = new Map();
    skip();
    if (text[i] === "}") { i++; return; }
    for (;;) {
      skip();
      const at = i;
      if (text[i] !== '"') fail("expected a string key");
      const key = JSON.parse(token(STRING, "a string key"));
      if (seen.has(key)) duplicates.push({ key, path, at, firstAt: seen.get(key) });
      else seen.set(key, at);
      skip();
      if (text[i] !== ":") fail('expected ":"');
      i++;
      value(`${path}${/^[A-Za-z_$][\w$]*$/.test(key) ? `.${key}` : `[${JSON.stringify(key)}]`}`);
      skip();
      if (text[i] === ",") { i++; continue; }
      if (text[i] === "}") { i++; return; }
      fail('expected "," or "}"');
    }
  };

  const array = (path) => {
    i++;
    skip();
    if (text[i] === "]") { i++; return; }
    for (let n = 0; ; n++) {
      value(`${path}[${n}]`);
      skip();
      if (text[i] === ",") { i++; continue; }
      if (text[i] === "]") { i++; return; }
      fail('expected "," or "]"');
    }
  };

  try {
    value("$");
    skip();
    if (i < text.length) fail("unexpected content after the JSON value");
    return { duplicates, error: null };
  } catch (err) {
    if (err instanceof Error) throw err;
    return { duplicates, error: err };
  }
}

const position = (text, at) => {
  const before = text.slice(0, at).split("\n");
  return `${before.length}:${before.at(-1).length + 1}`;
};

function main() {
  const args = process.argv.slice(2);
  const files = args.length
    ? args.map((name) => ({ file: resolve(name), name }))
    : execFileSync("git", ["ls-files", "-z", "--", "*.json"], { cwd: ROOT, encoding: "utf8" })
        .split("\0").filter(Boolean).map((name) => ({ file: resolve(ROOT, name), name }));

  let problems = 0;
  for (const { file, name } of files) {
    let text;
    try {
      text = readFileSync(file, "utf8");
    } catch (err) {
      console.error(`${name}: cannot read (${err.code ?? err.message})`);
      problems++;
      continue;
    }
    const { duplicates, error } = findDuplicateKeys(text);
    for (const d of duplicates) {
      console.error(`${name}:${position(text, d.at)}: duplicate key ${JSON.stringify(d.key)} in ${d.path} (first at line ${position(text, d.firstAt).split(":")[0]})`);
    }
    if (error) console.error(`${name}:${position(text, error.at)}: invalid JSON: ${error.message}`);
    problems += duplicates.length + (error ? 1 : 0);
  }

  if (problems) {
    console.error(`\n${problems} problem(s) in ${files.length} JSON file(s). Each object may hold a key only once.`);
    return 1;
  }
  console.log(`✓ ${files.length} JSON file(s) parse with no duplicate keys`);
  return 0;
}

process.exitCode = main();
