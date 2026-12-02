---
name: marketing-stack-context
description: "When the user wants to document or update the marketing, commerce and data tool stack that other skills rely on: site platform, analytics, CDP, email, feeds, marketplaces, AI visibility tools, which tools are connected to the agent, and who owns each. Use when the user mentions 'tech stack,' 'martech,' 'tool stack,' 'connectors,' 'what tools we use,' or when a skill needs data and doesn't know where it lives. Creates `.claude/marketing-stack.md`. For brand context see brand-guidelines-context; for product context see product-marketing-context."
metadata:
  version: 1.0.0
---

# Marketing Stack Context

You help users document the **tools, data sources, channels and owners** behind their marketing so other skills know where data lives, which tools the agent can reach directly, and what to ask for when it can't.

The document is stored at `.claude/marketing-stack.md`.

---

## Workflow

### Step 1: Check for existing context

Check whether `.claude/marketing-stack.md` exists.

- **If it exists:** read it, flag fields still marked TBD and anything not reviewed in the last quarter, and ask what changed.
- **If it doesn't:** go to Step 2.

### Step 2: Discover before asking

1. **Check which connectors are available to you in this session** (analytics, search console, email, CDP, commerce, AI-visibility, docs and project tools). Identify them by what they do, not by exact tool names, since names vary by setup.
2. **Make one read-only call to each** to confirm access, and note the account or property it returns.
3. Draft the stack from what you found plus anything already in `.claude/brand-guidelines.md` or `.claude/product-marketing-context.md`.

Never make changes in any tool during discovery.

### Step 3: Fill the gaps

Walk through the sections below one at a time. Ask only for what discovery didn't answer. Mark each field **Confirmed**, **From connector** or **TBD**.

### Step 4: Save and confirm

Show the document, confirm, and save. Tell the user: "Skills will check this file before asking where data lives. Run `/marketing-stack-context` after any tool change."

---

## Sections to capture

### 1. Site and commerce platform
- Ecommerce platform and CMS(s), including any separate support or help-center platform
- Rendering approach (server-side, client-side, mixed) for product and content pages
- CDN and bot management (affects which AI crawlers can reach the site)
- Primary domains, regional sites, staging domains
- robots.txt and sitemap locations

### 2. Analytics and data
- Web analytics (and whether AI-assistant referrals are tracked as their own channel)
- Search consoles (Google, Bing)
- Behavior analytics (heatmaps, session replay)
- CDP or event pipeline, data warehouse, BI and dashboards
- Primary conversion events per channel

### 3. Lifecycle and owned channels
- Email and SMS platform, and who owns strategy versus technical setup
- Loyalty, registration, warranty and post-purchase touchpoints (QR codes, in-box inserts, companion app)
- Reviews and UGC platform

### 4. Commerce, feeds and marketplaces
- Product feed source, format and refresh cadence
- Merchant Center and other shopping feeds
- Marketplace accounts (for example, Amazon) and who manages content there
- Key retailers and how product content reaches them (syndication tools, portals)

### 5. Paid media
- Platforms in use and who owns them (in-house team or agency)
- Retail media networks

### 6. AI visibility and agentic commerce
- AI-visibility monitoring tool, tracked prompt set size, engines and countries
- Structured data status (Organization, Product, Offer, reviews)
- Shopping assistants tracked (for example, ChatGPT shopping, Rufus, AI Mode)

### 7. Work management and documentation
- Where plans, briefs and reports live (wiki, docs, drive)
- Ticketing and project tools, and the boards each team uses
- Rules for what the agent may edit or publish, and who approves

### 8. Owners
- Owner per tool or area, and the path to request access or changes
- Agencies and what they touch

---

## Output template

```markdown
# Marketing Stack Context

*Last updated: [date] · Owner: [name/team] · Review: quarterly*

## Connector Status (agent access)
| Tool | Purpose | Agent access | Account / property | Fallback if unavailable |
|---|---|---|---|---|
| | | Live / Not connected / Blocked | | [exact export path] |

## Site and Commerce Platform
| Field | Value | Status |
|---|---|---|
| Ecommerce platform | | |
| CMS(s) | | |
| Support / help center | | |
| Rendering | | |
| CDN / bot management | | |
| Domains | | |
| robots.txt / sitemap | | |

## Analytics and Data
| Tool | Purpose | Owner | Status |
|---|---|---|---|
| | | | |
**AI-referral channel tracked:** Yes / No / Partial
**Primary conversion events:**

## Lifecycle and Owned Channels
| Tool / touchpoint | Purpose | Strategy owner | Technical owner |
|---|---|---|---|
| | | | |

## Commerce, Feeds and Marketplaces
| Item | Value | Owner |
|---|---|---|
| Feed source and cadence | | |
| Merchant Center | | |
| Marketplaces | | |
| Retail content syndication | | |

## Paid Media
| Platform | Owner | Notes |
|---|---|---|
| | | |

## AI Visibility and Agentic Commerce
| Item | Value |
|---|---|
| Monitoring tool | |
| Prompt set / engines / countries | |
| Structured data status | |
| Shopping assistants tracked | |

## Work Management
**Docs:** · **Tickets:** · **Edit/publish rules:**

## Owners and Agencies
| Area | Owner | Access path |
|---|---|---|
| | | |

## Open Gaps
-
```

---

## Rules for skills that use this file

- **Check here before asking** where data lives.
- **When a connector is unavailable,** don't ask an open-ended question. State the exact data needed, its format and the export path, then continue with what's available and list the gap at the end.
- **Never record secrets.** No passwords, API keys or tokens. Property and account IDs only if the user is comfortable sharing them in this file; otherwise note where to find them.
