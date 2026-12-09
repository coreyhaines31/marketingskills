#!/usr/bin/env node
// Keep the README badge links tagged, and keep README tracking tags out of skills.
//
//   node scripts/check-readme-badges.mjs               # check this repo
//   node scripts/check-readme-badges.mjs --root <dir>  # check another checkout
//
// Rules:
//   - the root README links the badge, subscribe, and footer images, and each link carries
//     utm_source=github, utm_medium=readme, utm_campaign=readme-badges and its own utm_content
//   - no skills/**/SKILL.md carries the README tags (utm_medium=readme, utm_campaign=readme-badges,
//     utm_content=marketingskills_). Teaching examples that only name utm_medium are fine.
// UTM tags are allowed in README files only; see "What a guide can't include" in tools/PARTNERS.md.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname, relative, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const rootIdx = process.argv.indexOf("--root");
const ROOT = rootIdx > -1 ? resolve(process.argv[rootIdx + 1] ?? ".") : resolve(HERE, "..");

const COMMON = { utm_source: "github", utm_medium: "readme", utm_campaign: "readme-badges" };
const BADGES = [
  { name: "badge", image: "https://marketing-skills.com/badge/badge.svg", host: "marketing-skills.com", content: "marketingskills_badge" },
  { name: "subscribe", image: "https://marketing-skills.com/badge/subscribe.svg", host: "swipefiles.com", content: "marketingskills_subscribe" },
  { name: "footer", image: "https://marketing-skills.com/badge/footer.svg", host: "marketing-skills.com", content: "marketingskills_footer" },
];
const SKILL_BANNED = /utm_medium=readme|utm_campaign=readme-badges|utm_content=marketingskills_/;

const errors = [];
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// README badges: [![alt](image)](link)
const readmePath = resolve(ROOT, "README.md");
if (!existsSync(readmePath)) {
  errors.push("README.md: not found");
} else {
  const readme = readFileSync(readmePath, "utf8");
  for (const badge of BADGES) {
    const match = readme.match(new RegExp(`\\[!\\[[^\\]]*\\]\\(${escape(badge.image)}\\)\\]\\(([^)\\s]+)\\)`));
    if (!match) {
      errors.push(`README.md: missing the ${badge.name} link ([![...](${badge.image})](...))`);
      continue;
    }
    let url;
    try {
      url = new URL(match[1]);
    } catch {
      errors.push(`README.md: ${badge.name} link is not a valid URL: ${match[1]}`);
      continue;
    }
    if (url.hostname !== badge.host) errors.push(`README.md: ${badge.name} link should point to ${badge.host}, got ${url.hostname}`);
    for (const [key, value] of Object.entries({ ...COMMON, utm_content: badge.content })) {
      const got = url.searchParams.get(key);
      if (got !== value) errors.push(`README.md: ${badge.name} link needs ${key}=${value}${got === null ? "" : ` (has ${key}=${got})`}`);
    }
  }
}

// Skills: the README tags must not leak into any SKILL.md
const skillFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (entry.isFile() && entry.name === "SKILL.md") skillFiles.push(p);
  }
};
const skillsDir = resolve(ROOT, "skills");
if (existsSync(skillsDir)) walk(skillsDir);
for (const file of skillFiles) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    const hit = line.match(SKILL_BANNED);
    if (hit) errors.push(`${relative(ROOT, file).split(sep).join("/")}:${i + 1}: README tracking tag ${hit[0]} (UTM tags belong in README files only)`);
  });
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  console.error(`\n${errors.length} problem(s). See "What a guide can't include" in tools/PARTNERS.md.`);
  process.exit(1);
}
console.log(`✓ README badge links tagged (${BADGES.length}); no README tags in ${skillFiles.length} SKILL.md files`);
