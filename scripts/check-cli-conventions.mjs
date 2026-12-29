#!/usr/bin/env node
// Check that tools/clis/*.js follow the conventions in AGENTS.md, tools/PARTNERS.md
// and tools/clis/README.md.
//
//   node scripts/check-cli-conventions.mjs               # check this repo
//   node scripts/check-cli-conventions.mjs --static      # skip running each CLI
//   node scripts/check-cli-conventions.mjs --root <dir>  # check another checkout
//
// Rules:
//   - every tools/clis/<name>.js is listed in the Available CLIs table and the
//     Authentication table in tools/clis/README.md, and no row points at a CLI that
//     does not exist (duplicates are flagged too)
//   - each CLI passes `node --check` and imports only Node built-in modules (zero-dependency
//     single-file scripts, Node 18+)
//   - each CLI has a dry-run mode (dry-run, dryRun, or dry_run)
//   - each CLI declares a request deadline (--timeout-ms or AbortSignal.timeout), unless it
//     is listed in TIMEOUT_EXEMPT below with a reason (currently only truelist.js, which
//     tools/clis/README.md notes is not covered yet)
//   - run with no arguments and no provider credentials, each CLI prints usage and exits 0
//     (skipped with --static)

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { builtinModules } from "node:module";

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const rootIdx = argv.indexOf("--root");
const ROOT = rootIdx > -1 ? resolve(argv[rootIdx + 1] ?? ".") : resolve(HERE, "..");
const staticOnly = argv.includes("--static");
const NO_ARG_TIMEOUT_MS = 15000;

// CLIs that do not declare a request deadline yet. Keep this list short and explain why;
// remove an entry once the CLI supports --timeout-ms / AbortSignal.timeout.
const TIMEOUT_EXEMPT = new Map([
  ["truelist.js", "not covered by the 120-second request deadline yet (see tools/clis/README.md)"],
]);

const README = "tools/clis/README.md";
const errors = [];
const read = (p) => readFileSync(resolve(ROOT, p), "utf8").replace(/\r\n?/g, "\n");

let cliFiles = [];
const clisDir = resolve(ROOT, "tools/clis");
if (!existsSync(clisDir) || !statSync(clisDir).isDirectory()) {
  errors.push("tools/clis: directory not found");
} else {
  cliFiles = readdirSync(clisDir).filter((name) => name.endsWith(".js") && statSync(resolve(clisDir, name)).isFile()).sort();
}

// --- README tables --------------------------------------------------------
function section(text, heading) {
  const start = text.indexOf(heading);
  if (start === -1) return null;
  const rest = text.slice(start + heading.length);
  const next = rest.search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next);
}

function tableNames(block, pattern) {
  return [...block.matchAll(pattern)].map((m) => m[1]);
}

function checkTable(label, names, suffix) {
  const seen = new Set();
  for (const name of names) {
    if (seen.has(name)) errors.push(`${README}: ${label} table lists ${name}${suffix} more than once`);
    seen.add(name);
  }
  const files = new Set(cliFiles.map((f) => f.replace(/\.js$/, "")));
  for (const name of files) {
    if (!seen.has(name)) errors.push(`${README}: ${label} table is missing ${name}${suffix}`);
  }
  for (const name of seen) {
    if (!files.has(name)) errors.push(`${README}: ${label} table lists ${name}${suffix}, but tools/clis/${name}.js does not exist`);
  }
}

if (!existsSync(resolve(ROOT, README))) {
  errors.push(`${README}: not found`);
} else {
  const readme = read(README);
  const available = section(readme, "## Available CLIs");
  if (available === null) errors.push(`${README}: missing the ## Available CLIs section`);
  else checkTable("Available CLIs", tableNames(available, /^\|\s*`([a-z0-9-]+)\.js`\s*\|/gm), ".js");

  const auth = section(readme, "## Authentication");
  if (auth === null) errors.push(`${README}: missing the ## Authentication section`);
  else checkTable("Authentication", tableNames(auth, /^\|\s*`([a-z0-9-]+)`\s*\|/gm), "");
}

// --- Per-CLI static checks ------------------------------------------------
const builtins = new Set(builtinModules.map((m) => m.replace(/^node:/, "")));

function importSpecifiers(source) {
  const specs = [];
  for (const m of source.matchAll(/\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) specs.push(m[1]);
  for (const m of source.matchAll(/^\s*import\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/gm)) specs.push(m[1]);
  for (const m of source.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) specs.push(m[1]);
  return specs;
}

for (const file of cliFiles) {
  const abs = resolve(clisDir, file);
  const name = `tools/clis/${file}`;
  const source = read(name);

  for (const spec of importSpecifiers(source)) {
    const normalized = spec.replace(/^node:/, "");
    if (spec.startsWith("node:") && builtins.has(normalized)) continue;
    if (builtins.has(normalized)) continue;
    errors.push(`${name}: non-builtin import ${JSON.stringify(spec)} (CLIs must be single files that import only Node built-ins)`);
  }

  if (!/dry-run|dryRun|dry_run/.test(source)) {
    errors.push(`${name}: no dry-run mode found (expected dry-run, dryRun, or dry_run)`);
  }

  if (!/--timeout-ms|AbortSignal\.timeout/.test(source) && !TIMEOUT_EXEMPT.has(file)) {
    errors.push(`${name}: no request deadline found (--timeout-ms or AbortSignal.timeout); add one or a reviewed TIMEOUT_EXEMPT entry`);
  }

  const syntax = spawnSync(process.execPath, ["--check", abs], { encoding: "utf8", timeout: 10000 });
  if (syntax.status !== 0) {
    const detail = (syntax.stderr || syntax.error?.message || "").trim().split("\n").find(Boolean) ?? "unknown error";
    errors.push(`${name}: syntax check failed: ${detail}`);
  }
}

// --- No-argument usage ----------------------------------------------------
if (!staticOnly) {
  const env = {};
  for (const key of ["PATH", "Path", "HOME", "USERPROFILE", "SYSTEMROOT", "SystemRoot", "TEMP", "TMP", "TMPDIR"]) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  for (const file of cliFiles) {
    const abs = resolve(clisDir, file);
    const name = `tools/clis/${file}`;
    // Skip CLIs that failed the syntax check; node would only repeat that error.
    if (errors.some((e) => e.startsWith(`${name}: syntax check failed`))) continue;
    const run = spawnSync(process.execPath, [abs], { cwd: ROOT, env, encoding: "utf8", timeout: NO_ARG_TIMEOUT_MS, windowsHide: true });
    if (run.error) {
      const timedOut = run.error.code === "ETIMEDOUT";
      errors.push(`${name}: ${timedOut ? `did not exit within ${NO_ARG_TIMEOUT_MS / 1000}s` : `failed to start (${run.error.message})`} when run with no arguments`);
      continue;
    }
    if (run.status !== 0) {
      const detail = (run.stderr || "").trim().split("\n").find(Boolean) ?? "";
      errors.push(`${name}: exited ${run.status} when run with no arguments${detail ? ` (${detail.slice(0, 120)})` : ""}`);
      continue;
    }
    if (!`${run.stdout ?? ""}${run.stderr ?? ""}`.trim()) {
      errors.push(`${name}: printed nothing when run with no arguments (expected usage)`);
    }
  }
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  console.error(`\n${errors.length} CLI convention problem(s) in ${cliFiles.length} CLI(s).`);
  process.exitCode = 1;
} else {
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  console.log(
    `✓ ${plural(cliFiles.length, "CLI follows", "CLIs follow")} conventions: README tables in sync, zero-dependency, ` +
    `dry-run and request deadline declared${staticOnly ? "" : ", no-argument usage exits 0"}`
  );
}
