# AGENTS.md

Guidelines for AI agents working in this repository.

## Repository Overview

This repository contains **Agent Skills** for AI agents following the [Agent Skills specification](https://agentskills.io/specification.md). It also serves as a **Claude Code plugin marketplace** via `.claude-plugin/marketplace.json`.

- **Name**: Hard Tech Marketing Skills
- **GitHub**: [jeremiahandrick/hardtechmarketingskills](https://github.com/jeremiahandrick/hardtechmarketingskills)
- **Creator**: Jeremiah Andrick
- **License**: MIT
- **FORK**: This is a Fork of Corey Haines's MarketingSkills library at (Https://github.com/coreyhaines/marketingskills)

## Repository Structure

```
hardtechmarketingskills/
├── .claude-plugin/
│   └── marketplace.json   # Claude Code plugin marketplace manifest
├── skills/                # Agent Skills (company-agnostic)
│   └── skill-name/
│       └── SKILL.md       # Required skill file
├── tools/                 # Tool registry and integration guides
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## Context Layer (read this before editing skills)

These skills are company-agnostic. Everything specific to a company lives in **context files** that each user creates in their own workspace. Skills read them at runtime.

| File | Scope | Created by |
|---|---|---|
| `.claude/brand-guidelines.md` | Company brand: mission, pillars, voice, portfolio, visual identity, claim rules | `brand-guidelines-context` |
| `.claude/product-marketing-context.md` | Portfolio index of product families | `product-marketing-context` |
| `.claude/product-context/[family].md` | One file per product family | `product-marketing-context` |
| `.claude/marketing-stack.md` | Tools, data, channels, owners and agent access | `marketing-stack-context` |

Every skill starts with the same "Check for marketing context first" block. Keep it consistent when adding or editing skills.

### Sharing rules

This repository is public. Before committing:

- **No company-specific content in skills.** Use neutral examples ("a premium wireless headset") or placeholders. Company details belong in the user's context files, which are gitignored.
- **No licensed third-party skills.** Vendor "client edition" skills (for example, an AEO platform's client skill) stay in the user's private copy. They're gitignored here.
- **No internal documents.** PRDs, decks, account IDs and credentials never go in this repo.

### Business model assumptions

Skills are written for **hard tech**: physical products, often with companion software, sold through DTC, retail and marketplaces. When adapting an upstream SaaS skill, replace signup/trial/MRR framing with purchase, attach, registration, retail and post-purchase framing.

## Build / Lint / Test Commands

**Not applicable** - This is a content-only repository with no executable code.

Verify manually:
- YAML frontmatter is valid
- `name` field matches directory name exactly
- `name` is 1-64 chars, lowercase alphanumeric and hyphens only
- `description` is 1-1024 characters

## Agent Skills Specification

Skills follow the [Agent Skills spec](https://agentskills.io/specification.md).

### Required Frontmatter

```yaml
---
name: skill-name
description: What this skill does and when to use it. Include trigger phrases.
---
```

### Frontmatter Field Constraints

| Field         | Required | Constraints                                                      |
|---------------|----------|------------------------------------------------------------------|
| `name`        | Yes      | 1-64 chars, lowercase `a-z`, numbers, hyphens. Must match dir.   |
| `description` | Yes      | 1-1024 chars. Describe what it does and when to use it.          |
| `license`     | No       | License name (default: MIT)                                      |
| `metadata`    | No       | Key-value pairs (author, version, etc.)                          |

### Name Field Rules

- Lowercase letters, numbers, and hyphens only
- Cannot start or end with hyphen
- No consecutive hyphens (`--`)
- Must match parent directory name exactly

**Valid**: `page-cro`, `email-sequence`, `ab-test-setup`
**Invalid**: `Page-CRO`, `-page`, `page--cro`

### Optional Skill Directories

```
skills/skill-name/
├── SKILL.md        # Required - main instructions (<500 lines)
├── references/     # Optional - detailed docs loaded on demand
├── scripts/        # Optional - executable code
└── assets/         # Optional - templates, data files
```

## Writing Style Guidelines

### Structure

- Keep `SKILL.md` under 500 lines (move details to `references/`)
- Use H2 (`##`) for main sections, H3 (`###`) for subsections
- Use bullet points and numbered lists liberally
- Short paragraphs (2-4 sentences max)

### Tone

- Direct and instructional
- Second person ("You are a conversion rate optimization expert")
- Professional but approachable

### Formatting

- Bold (`**text**`) for key terms
- Code blocks for examples and templates
- Tables for reference data
- No excessive emojis

### Clarity Principles

- Clarity over cleverness
- Specific over vague
- Active voice over passive
- One idea per section

### Description Field Best Practices

The `description` is critical for skill discovery. Include:
1. What the skill does
2. When to use it (trigger phrases)
3. Related skills for scope boundaries

```yaml
description: When the user wants to optimize conversions on any marketing page. Use when the user says "CRO," "conversion rate optimization," "this page isn't converting." For cart and checkout, see checkout-cro.
```

## Claude Code Plugin

This repo also serves as a plugin marketplace. The manifest at `.claude-plugin/marketplace.json` lists all skills for installation via:

```bash
/plugin marketplace add jeremiahandrick/hardtechmarketingskills
/plugin install hard-tech-marketing-skills
```

See [Claude Code plugins documentation](https://code.claude.com/docs/en/plugins.md) for details.

## Git Workflow

### Branch Naming

- New skills: `feature/skill-name`
- Improvements: `fix/skill-name-description`
- Documentation: `docs/description`

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat: add skill-name skill`
- `fix: improve clarity in page-cro`
- `docs: update README`

### Pull Request Checklist

- [ ] `name` matches directory name exactly
- [ ] `name` follows naming rules (lowercase, hyphens, no `--`)
- [ ] `description` is 1-1024 chars with trigger phrases
- [ ] `SKILL.md` is under 500 lines
- [ ] No sensitive data or credentials
- [ ] No company-specific content (see Sharing rules)

## Tool Integrations

This repository includes a tools registry for agent-compatible marketing tools.

- **Tool discovery**: Read `tools/REGISTRY.md` to see available tools and their capabilities
- **Integration details**: See `tools/integrations/{tool}.md` for API endpoints, auth, and common operations
- **MCP-enabled tools**: ga4, stripe, mailchimp, google-ads, resend, zapier

### Registry Structure

```
tools/
├── REGISTRY.md              # Index of all tools with capabilities
└── integrations/            # Detailed integration guides
    ├── ga4.md
    ├── stripe.md
    ├── rewardful.md
    └── ...
```

### When to Use Tools

Skills reference relevant tools for implementation. For example:
- `referral-program` skill → rewardful, tolt, dub-co, mention-me guides
- `analytics-tracking` skill → ga4, mixpanel, segment guides
- `email-sequence` skill → customer-io, mailchimp, resend guides
- `paid-ads` skill → google-ads, meta-ads, linkedin-ads guides

## Checking for Updates

When using any skill from this repository:

1. **Once per session**, on first skill use, check for updates:
   - Fetch `VERSIONS.md` from GitHub: https://raw.githubusercontent.com/jeremiahandrick/hardtechmarketingskills/main/VERSIONS.md
   - Compare versions against local skill files

2. **Only prompt if meaningful**:
   - 2 or more skills have updates, OR
   - Any skill has a major version bump (e.g., 1.x to 2.x)

3. **Non-blocking notification** at end of response:
   ```
   ---
   Skills update available: X marketing skills have updates.
   Say "update skills" to update automatically, or run `git pull` in your hardtechmarketingskills folder.
   ```

4. **If user says "update skills"**:
   - Run `git pull` in the hardtechmarketingskills directory
   - Confirm what was updated

## Skill Categories

See `README.md` for the current list of skills organized by category. When adding new skills, follow the naming patterns of existing skills in that category.
