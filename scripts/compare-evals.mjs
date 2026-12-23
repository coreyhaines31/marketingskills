#!/usr/bin/env node
// Compare two trigger-eval reports (before and after a description or prompt change).
//
//   node scripts/compare-evals.mjs --before <report.json> --after <report.json>
//     [--markdown] [--json] [--fail-on-regression]
//
// Recomputes both summaries with the same scoring as trigger-eval.mjs, then reports:
//   - overall pass rate, positives pass rate, false triggers and errors (after - before)
//   - pass rate by prompt kind
//   - pass rate per expected skill (positives only)
//   - prompt ids whose pass rate improved (fixed) or fell (regressed), grouped by id so
//     repeated runs (--repeat 2+) compare as pass counts, not single runs
//   - prompt ids present in only one report
//
// --markdown prints a markdown summary for a PR description, --json prints the raw
// comparison object, and --fail-on-regression exits 1 when the overall pass rate drops
// or any prompt regresses. Without that flag the exit code is 0 whenever both files parse.

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { summarize } from "./trigger-eval.mjs";

const USAGE = `Usage: node scripts/compare-evals.mjs --before <report.json> --after <report.json> [--markdown | --json] [--fail-on-regression]

  --before <file>        trigger-eval report from the baseline run
  --after <file>         trigger-eval report from the changed run
  --markdown             print a markdown summary suitable for a PR description
  --json                 print the machine-readable comparison object
  --fail-on-regression   exit 1 if the overall pass rate drops or any prompt regresses
  --help                 show this message`;

export function parseArgs(argv) {
  const opts = { format: "text", failOnRegression: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--before" || arg === "--after") {
      const value = argv[++i];
      if (!value || value.startsWith("--")) throw new Error(`${arg} needs a file path`);
      opts[arg.slice(2)] = value;
    } else if (arg === "--markdown") opts.format = "markdown";
    else if (arg === "--json") opts.format = "json";
    else if (arg === "--fail-on-regression") opts.failOnRegression = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

const round1 = (n) => Math.round(n * 10) / 10;
const pct = (pass, n) => (n ? round1((100 * pass) / n) : 0);
const signed = (n, unit = "") => `${n > 0 ? "+" : ""}${n}${unit}`;

function groupById(rows) {
  const map = new Map();
  for (const row of rows) {
    if (!row || typeof row.id !== "string") continue;
    const entry = map.get(row.id) ?? { id: row.id, kind: row.kind, expect: row.expect ?? [], total: 0, pass: 0, outcomes: {} };
    if (entry.kind === undefined && row.kind !== undefined) entry.kind = row.kind;
    if ((!entry.expect || entry.expect.length === 0) && Array.isArray(row.expect) && row.expect.length) entry.expect = row.expect;
    if (row.outcome !== "error") {
      entry.total++;
      if (row.outcome === "pass") entry.pass++;
      const outcome = row.outcome ?? "unknown";
      entry.outcomes[outcome] = (entry.outcomes[outcome] ?? 0) + 1;
    }
    map.set(row.id, entry);
  }
  return map;
}

const rates = (entry) => ({ ...entry, rate: pct(entry.pass, entry.total) });

function perSkill(rows) {
  const map = new Map();
  for (const row of rows) {
    if (row.outcome === "error" || row.kind === "none") continue;
    const skill = Array.isArray(row.expect) && row.expect.length ? row.expect[0] : "(none)";
    const entry = map.get(skill) ?? { n: 0, pass: 0 };
    entry.n++;
    if (row.outcome === "pass") entry.pass++;
    map.set(skill, entry);
  }
  return map;
}

export function compareReports(before, after) {
  if (!before || !Array.isArray(before.rows)) throw new Error("before report is missing a rows array");
  if (!after || !Array.isArray(after.rows)) throw new Error("after report is missing a rows array");

  const beforeSummary = summarize(before.rows);
  const afterSummary = summarize(after.rows);
  const beforeById = groupById(before.rows);
  const afterById = groupById(after.rows);

  const idsBefore = new Set(beforeById.keys());
  const idsAfter = new Set(afterById.keys());
  const sharedIds = [...idsBefore].filter((id) => idsAfter.has(id)).sort();
  const onlyBefore = [...idsBefore].filter((id) => !idsAfter.has(id)).sort();
  const onlyAfter = [...idsAfter].filter((id) => !idsBefore.has(id)).sort();

  const fixed = [];
  const regressed = [];
  for (const id of sharedIds) {
    const b = rates(beforeById.get(id));
    const a = rates(afterById.get(id));
    if (b.total === 0 || a.total === 0) continue;
    const item = { id, kind: a.kind ?? b.kind, expect: a.expect?.length ? a.expect : b.expect, before: b, after: a };
    if (a.rate > b.rate) fixed.push(item);
    else if (a.rate < b.rate) regressed.push(item);
  }
  fixed.sort((x, y) => y.after.rate - y.before.rate - (x.after.rate - x.before.rate) || x.id.localeCompare(y.id));
  regressed.sort((x, y) => x.after.rate - x.before.rate - (y.after.rate - y.before.rate) || x.id.localeCompare(y.id));

  const kinds = [...new Set([...before.rows, ...after.rows].map((r) => r.kind ?? "(none)"))].sort();
  const byKind = kinds.map((kind) => {
    const bRows = before.rows.filter((r) => (r.kind ?? "(none)") === kind);
    const aRows = after.rows.filter((r) => (r.kind ?? "(none)") === kind);
    const b = summarize(bRows);
    const a = summarize(aRows);
    return {
      kind,
      before: { n: b.n, pass: b.pass, errors: b.errors },
      after: { n: a.n, pass: a.pass, errors: a.errors },
      delta: round1(a.pass - b.pass),
    };
  });

  const beforeSkills = perSkill(before.rows);
  const afterSkills = perSkill(after.rows);
  const skills = [...new Set([...beforeSkills.keys(), ...afterSkills.keys()])].sort();
  const perSkillRows = skills.map((skill) => {
    const b = beforeSkills.get(skill) ?? { n: 0, pass: 0 };
    const a = afterSkills.get(skill) ?? { n: 0, pass: 0 };
    const beforeRate = pct(b.pass, b.n);
    const afterRate = pct(a.pass, a.n);
    return {
      skill,
      before: { n: b.n, pass: b.pass, rate: beforeRate },
      after: { n: a.n, pass: a.pass, rate: afterRate },
      delta: round1(afterRate - beforeRate),
    };
  });
  perSkillRows.sort((x, y) => y.delta - x.delta || x.skill.localeCompare(y.skill));

  return {
    before: {
      label: before.label ?? "before",
      ran: before.ran ?? null,
      model: before.model ?? null,
      rows: before.rows.length,
      cost_usd: before.cost_usd ?? null,
      summary: beforeSummary,
    },
    after: {
      label: after.label ?? "after",
      ran: after.ran ?? null,
      model: after.model ?? null,
      rows: after.rows.length,
      cost_usd: after.cost_usd ?? null,
      summary: afterSummary,
    },
    deltas: {
      pass: round1(afterSummary.pass - beforeSummary.pass),
      positives_pass: round1(afterSummary.positives.pass - beforeSummary.positives.pass),
      false_triggers: afterSummary.false_triggers - beforeSummary.false_triggers,
      errors: afterSummary.errors - beforeSummary.errors,
      wrong_skill: afterSummary.positives.wrong_skill - beforeSummary.positives.wrong_skill,
      no_trigger: afterSummary.positives.no_trigger - beforeSummary.positives.no_trigger,
      other_skill: afterSummary.positives.other_skill - beforeSummary.positives.other_skill,
    },
    by_kind: byKind,
    per_skill: perSkillRows,
    fixed,
    regressed,
    shared_ids: sharedIds.length,
    only_before: onlyBefore,
    only_after: onlyAfter,
  };
}

function outcomeSummary(entry) {
  const parts = Object.entries(entry.outcomes).sort(([a], [b]) => a.localeCompare(b)).map(([outcome, n]) => `${outcome} x${n}`);
  return parts.join(", ");
}

export function renderText(result) {
  const b = result.before;
  const a = result.after;
  const s = b.summary;
  const t = a.summary;
  const lines = [];
  lines.push(`Trigger eval comparison: ${b.label} -> ${a.label}`);
  lines.push(`rows: before n=${b.rows} (${s.errors} errors), after n=${a.rows} (${t.errors} errors)`);
  if (b.model || a.model) lines.push(`model: ${b.model ?? "?"} -> ${a.model ?? "?"}`);
  lines.push("");
  const metricWidth = 18;
  lines.push(`${"Metric".padEnd(metricWidth)} ${"Before".padStart(8)} ${"After".padStart(8)} ${"Delta".padStart(10)}`);
  lines.push(`${"Overall pass".padEnd(metricWidth)} ${`${s.pass}%`.padStart(8)} ${`${t.pass}%`.padStart(8)} ${signed(result.deltas.pass, " pts").padStart(10)}`);
  lines.push(`${"Positives pass".padEnd(metricWidth)} ${`${s.positives.pass}%`.padStart(8)} ${`${t.positives.pass}%`.padStart(8)} ${signed(result.deltas.positives_pass, " pts").padStart(10)}`);
  lines.push(`${"False triggers".padEnd(metricWidth)} ${String(s.false_triggers).padStart(8)} ${String(t.false_triggers).padStart(8)} ${signed(result.deltas.false_triggers).padStart(10)}`);
  lines.push(`${"Errors".padEnd(metricWidth)} ${String(s.errors).padStart(8)} ${String(t.errors).padStart(8)} ${signed(result.deltas.errors).padStart(10)}`);
  lines.push("");
  lines.push("By kind:");
  for (const row of result.by_kind) {
    lines.push(`  ${row.kind.padEnd(12)} ${`${row.before.pass}%`.padStart(6)} -> ${`${row.after.pass}%`.padStart(6)}  (${signed(row.delta, " pts")}, n=${row.before.n} -> ${row.after.n})`);
  }
  const changed = result.per_skill.filter((row) => row.delta !== 0 || row.before.n !== row.after.n || row.before.pass !== row.after.pass);
  lines.push("");
  if (changed.length) {
    lines.push("Per-skill changes (positives):");
    for (const row of changed) {
      lines.push(`  ${row.skill.padEnd(20)} ${row.before.pass}/${row.before.n} (${row.before.rate}%) -> ${row.after.pass}/${row.after.n} (${row.after.rate}%)  ${signed(row.delta, " pts")}`);
    }
  } else {
    lines.push("Per-skill changes (positives): none");
  }
  lines.push("");
  lines.push(`Fixed prompts (${result.fixed.length}):${result.fixed.length ? "" : " none"}`);
  for (const item of result.fixed) lines.push(`  ${item.id}: ${item.before.pass}/${item.before.total} -> ${item.after.pass}/${item.after.total} (before: ${outcomeSummary(item.before)}; after: ${outcomeSummary(item.after)})`);
  lines.push(`Regressed prompts (${result.regressed.length}):${result.regressed.length ? "" : " none"}`);
  for (const item of result.regressed) lines.push(`  ${item.id}: ${item.before.pass}/${item.before.total} -> ${item.after.pass}/${item.after.total} (before: ${outcomeSummary(item.before)}; after: ${outcomeSummary(item.after)})`);
  if (result.only_before.length || result.only_after.length) {
    lines.push("");
    lines.push(`Prompt sets differ: ${result.only_before.length} only in before, ${result.only_after.length} only in after (${result.shared_ids} shared ids compared).`);
    if (result.only_before.length) lines.push(`  only in before: ${result.only_before.join(", ")}`);
    if (result.only_after.length) lines.push(`  only in after: ${result.only_after.join(", ")}`);
  }
  return lines.join("\n");
}

export function renderMarkdown(result) {
  const b = result.before;
  const a = result.after;
  const s = b.summary;
  const t = a.summary;
  const lines = [];
  lines.push(`### Trigger eval: ${b.label} -> ${a.label}`);
  lines.push("");
  lines.push(`Rows: before n=${b.rows} (${s.errors} errors), after n=${a.rows} (${t.errors} errors). Model: ${b.model ?? "?"} -> ${a.model ?? "?"}.`);
  lines.push("");
  lines.push("| Metric | Before | After | Delta |");
  lines.push("|---|---:|---:|---:|");
  lines.push(`| Overall pass | ${s.pass}% | ${t.pass}% | ${signed(result.deltas.pass, " pts")} |`);
  lines.push(`| Positives pass | ${s.positives.pass}% | ${t.positives.pass}% | ${signed(result.deltas.positives_pass, " pts")} |`);
  lines.push(`| Wrong skill | ${s.positives.wrong_skill} | ${t.positives.wrong_skill} | ${signed(result.deltas.wrong_skill)} |`);
  lines.push(`| No trigger | ${s.positives.no_trigger} | ${t.positives.no_trigger} | ${signed(result.deltas.no_trigger)} |`);
  lines.push(`| Other skill | ${s.positives.other_skill} | ${t.positives.other_skill} | ${signed(result.deltas.other_skill)} |`);
  lines.push(`| False triggers | ${s.false_triggers} | ${t.false_triggers} | ${signed(result.deltas.false_triggers)} |`);
  lines.push(`| Errors | ${s.errors} | ${t.errors} | ${signed(result.deltas.errors)} |`);
  lines.push("");
  lines.push("| Kind | Before | After | Delta |");
  lines.push("|---|---:|---:|---:|");
  for (const row of result.by_kind) {
    lines.push(`| ${row.kind} | ${row.before.pass}% (n=${row.before.n}) | ${row.after.pass}% (n=${row.after.n}) | ${signed(row.delta, " pts")} |`);
  }
  const changed = result.per_skill.filter((row) => row.delta !== 0 || row.before.n !== row.after.n || row.before.pass !== row.after.pass);
  lines.push("");
  if (changed.length) {
    lines.push("| Skill | Before | After | Delta |");
    lines.push("|---|---:|---:|---:|");
    for (const row of changed) {
      lines.push(`| ${row.skill} | ${row.before.pass}/${row.before.n} (${row.before.rate}%) | ${row.after.pass}/${row.after.n} (${row.after.rate}%) | ${signed(row.delta, " pts")} |`);
    }
  } else {
    lines.push("No per-skill pass-rate changes.");
  }
  lines.push("");
  lines.push(`**Fixed prompts (${result.fixed.length}):** ${result.fixed.length ? result.fixed.map((item) => `\`${item.id}\` (${item.before.pass}/${item.before.total} -> ${item.after.pass}/${item.after.total})`).join(", ") : "none"}`);
  lines.push("");
  lines.push(`**Regressed prompts (${result.regressed.length}):** ${result.regressed.length ? result.regressed.map((item) => `\`${item.id}\` (${item.before.pass}/${item.before.total} -> ${item.after.pass}/${item.after.total})`).join(", ") : "none"}`);
  if (result.only_before.length || result.only_after.length) {
    lines.push("");
    lines.push(`Prompt sets differ: ${result.only_before.length} only in before, ${result.only_after.length} only in after; ${result.shared_ids} shared ids compared.`);
  }
  return lines.join("\n");
}

function hasRegression(result) {
  return result.deltas.pass < 0 || result.regressed.length > 0;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`compare-evals: ${err.message}\n\n${USAGE}`);
    return 2;
  }
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  if (!opts.before || !opts.after) {
    console.error(USAGE);
    return 2;
  }
  let before;
  let after;
  try {
    before = JSON.parse(readFileSync(opts.before, "utf8"));
  } catch (err) {
    console.error(`compare-evals: cannot read before report ${opts.before}: ${err.message}`);
    return 2;
  }
  try {
    after = JSON.parse(readFileSync(opts.after, "utf8"));
  } catch (err) {
    console.error(`compare-evals: cannot read after report ${opts.after}: ${err.message}`);
    return 2;
  }
  if (!before.label) before = { ...before, label: basename(opts.before, ".json") };
  if (!after.label) after = { ...after, label: basename(opts.after, ".json") };

  let result;
  try {
    result = compareReports(before, after);
  } catch (err) {
    console.error(`compare-evals: ${err.message}`);
    return 2;
  }

  if (opts.format === "json") console.log(JSON.stringify(result, null, 2));
  else if (opts.format === "markdown") console.log(renderMarkdown(result));
  else console.log(renderText(result));

  if (opts.failOnRegression && hasRegression(result)) {
    console.error("\ncompare-evals: regression detected (overall pass rate dropped or a prompt regressed)");
    return 1;
  }
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main();
