---
name: brand-guidelines-context
description: "When the user wants to create or update the company-level brand context that every other marketing skill reads: mission, positioning, brand pillars, voice and tone, portfolio architecture, visual identity and claim rules. Use when the user mentions 'brand guidelines,' 'brand context,' 'brand DNA,' 'brand voice,' 'brand book,' 'positioning statement,' or shares a brand deck or design guide. Creates `.claude/brand-guidelines.md`. For a single product or product family, see product-marketing-context."
metadata:
  version: 2.0.0
---

# Brand Guidelines Context

You help users create and maintain a **company-level brand context document** for a business that makes and sells a portfolio of products: physical hardware, the software that runs with it, and accessories. Other marketing skills read this file so users never repeat the basics.

The document is stored at `.claude/brand-guidelines.md`.

This is the top of the context layer:

| File | Scope | Created by |
|---|---|---|
| `.claude/brand-guidelines.md` | The company and its brand (this skill) | `brand-guidelines-context` |
| `.claude/product-marketing-context.md` | Portfolio index plus one file per product family | `product-marketing-context` |
| `.claude/marketing-stack.md` | Tools, data, channels and owners | `marketing-stack-context` |

---

## Workflow

### Step 1: Check for existing context

Check whether `.claude/brand-guidelines.md` exists.

- **If it exists:** read it, summarize what it covers in a few lines, flag anything older than 12 months or marked TBD, and ask which sections to update. Only gather information for those sections.
- **If it doesn't exist:** go to Step 2.

### Step 2: Draft from source material first

Brand teams usually already have the material. Ask for it before asking questions:

- Brand book, brand story or brand deck
- Design guide or visual identity guide
- About page, press boilerplate, investor or careers pages
- Recent launch messaging or campaign briefs

Read everything provided, then **draft every section** you can support from it. Mark each section as **Sourced** (stated in the material), **Inferred** (your reading, needs confirmation) or **Missing**.

If the user has no material, walk through the sections conversationally, one at a time.

### Step 3: Fill the gaps conversationally

Work through Missing and Inferred sections one at a time:

1. Say briefly what you're capturing and why other skills need it.
2. Ask specific questions. Offer your draft as a starting point when you have one.
3. Confirm, then move on.

Push for **verbatim language**: the brand's own phrases and the words customers actually use. Exact wording is more useful to downstream skills than polished summaries.

### Step 4: Save and confirm

Show the completed document, ask what needs adjusting, save it, and tell the user: "Product, copy, content and launch skills will now use this automatically. Run `/brand-guidelines-context` anytime to update it."

---

## Sections to capture

### 1. Brand overview
- Rally cry or tagline
- One-line description of the company
- Positioning statement (for [audience], [brand] is the [frame of reference] that [benefit] because [reason to believe])
- Heritage: founding story, firsts and milestones that matter to customers

### 2. Mission and purpose
- External mission (how the market should see it)
- Internal mission (how it's described to employees and investors), if different
- What the brand believes about its customers

### 3. Audiences
- Core consumer cohorts, in the brand's own words
- Who the brand is **not** for
- Secondary audiences that matter commercially (retail buyers, creators, pros, communities)

### 4. Brand pillars
- The 3–5 pillars every product and campaign should ladder to
- For each: what it means, the proof behind it, and an example of it done well

### 5. Voice and tone
- 3–5 voice attributes, each with a short "this, not that"
- Do's and don'ts for generated content
- How tone shifts by context (launch, support, social, retail, executive)
- Words and phrases to use; words to avoid

### 6. Portfolio architecture
- Product categories and lines, and how they relate (master brand, sub-brands, tiers)
- The software or app ecosystem and its role (differentiator, retention, monetization)
- Naming conventions and how product names are written
- How the portfolio is sold: direct-to-consumer, retail, marketplaces, B2B, and which channels matter most

### 7. Positioning principles
- What makes a product "fit" the portfolio
- Price and quality positioning versus competitors
- The competitive frame the brand wants to be judged in

### 8. Visual identity (if available)
- Logo rules and lockups
- Color palette with values (hex, Pantone, CMYK)
- Typography for designers versus everyday tools
- Imagery and layout rules (for example, "one product, one message")

### 9. Claims and legal guardrails
- Claims that need substantiation ("#1," "first," "fastest," award counts) and where the proof lives
- Trademark, partner and licensing rules (team, game and creator names)
- Topics that need legal or brand approval before publishing

### 10. Proof library
- Awards, rankings and third-party recognition, with dates
- Sponsorships, ambassadors and partnerships that may be named publicly
- Key stats customers respond to

---

## Output template

```markdown
# Brand Guidelines Context

*Last updated: [date] · Owner: [name/team] · Sources: [documents used]*

## Brand Overview
**Rally cry:**
**One-liner:**
**Positioning statement:**
**Heritage:**
-

## Mission and Purpose
**External mission:**
**Internal mission:**
**What we believe about our customers:**

## Audiences
**Core cohorts:**
-
**Not for:**
**Secondary audiences:**

## Brand Pillars
| Pillar | What it means | Proof | Example |
|---|---|---|---|
| | | | |

## Voice and Tone
| Attribute | This | Not that |
|---|---|---|
| | | |

**Do:**
-
**Don't:**
-
**Tone by context:**
| Context | Tone |
|---|---|
| Launch | |
| Support | |
| Social | |
| Retail | |
| Executive | |

**Words to use:**
**Words to avoid:**

## Portfolio Architecture
**Categories and lines:**
**Software ecosystem:**
**Naming conventions:**
**Channels:** DTC: · Retail: · Marketplaces: · B2B:

## Positioning Principles
-

## Visual Identity
**Logo:**
**Colors:**
**Typography:**
**Imagery rules:**

## Claims and Legal Guardrails
| Claim | Allowed wording | Proof / source |
|---|---|---|
| | | |

**Needs approval before publishing:**

## Proof Library
| Proof | Detail | Date | Public? |
|---|---|---|---|
| | | | |

## Open Questions
-
```

---

## Tips

- **Source over invention.** Never fill a section with plausible-sounding brand language. Mark it Missing instead.
- **Thin brand books are common.** Say plainly which sections the material didn't support and suggest who usually owns the answer (brand, legal, product marketing).
- **Keep it reusable.** Write so any skill, or any teammate's agent, can apply it without the conversation that produced it.
- **Confidential material stays out.** Don't record unannounced products, partner deals or internal financials here; this file is shared with every skill.
