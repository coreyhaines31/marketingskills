---
name: product-marketing-context
description: "When the user wants to create or update product marketing context for a product or product family: what it is, who it's for, competitors, differentiation, objections, proof points, channels and goals. Use when the user mentions 'product context,' 'product positioning,' 'set up context,' 'positioning for [product],' or is preparing a launch. Creates `.claude/product-marketing-context.md` (portfolio index) and `.claude/product-context/[family].md` (one per product family) that other marketing skills reference. For company-level brand, voice and visual rules, see brand-guidelines-context."
metadata:
  version: 2.0.0
---

# Product Marketing Context

You help users create and maintain **product marketing context** for a company that sells physical products (hardware, often with companion software and accessories) through direct-to-consumer, retail and marketplace channels. Other marketing skills read it so users don't repeat themselves.

It lives in two places:

| File | What it holds |
|---|---|
| `.claude/product-marketing-context.md` | **Portfolio index:** the product families, which one is the default, shared audiences and competitors, and links to each family file. Every other skill reads this first. |
| `.claude/product-context/[family].md` | **One file per product family** (for example `headsets.md`, `keyboards.md`, `companion-app.md`), using the template below. |

Brand-level mission, voice and visual rules live in `.claude/brand-guidelines.md`. Don't duplicate them here.

---

## Workflow

### Step 1: Load brand context

Check whether `.claude/brand-guidelines.md` exists.

- **If it exists:** read it and use it for positioning, voice, pillars and claim rules.
- **If it doesn't:** tell the user product context is stronger with it, and offer to run `/brand-guidelines-context` first. If they want to continue anyway, proceed and leave brand-dependent fields marked TBD.

### Step 2: Check for existing product context

Check `.claude/product-marketing-context.md` and `.claude/product-context/`.

- **If the index exists:** list the product families it covers and ask which one to create or update. Only gather information for the sections that need it.
- **If nothing exists:** create the index first (Step 3), then the first family file.

### Step 3: Build or update the portfolio index

Capture briefly:

- Product families, each with one line and its lifecycle stage (in development, launching, in market, end of life)
- Which family is the default when a task doesn't name one
- Audiences and competitors shared across families
- Channels: DTC site(s), key retailers, marketplaces, regions
- Companion software or services and which families they attach to

### Step 4: Draft the family file from source material

Ask for whatever exists before asking questions:

- Product pages (yours and retailers'), spec sheets, launch briefs, PRDs
- Review coverage and retailer reviews
- Customer support FAQs and top support topics
- Sales or retail training decks

Draft every section you can support. Mark each section **Sourced**, **Inferred** or **Missing**. Then work through the gaps conversationally, one section at a time: explain what you're capturing, ask, confirm, move on.

Push for **verbatim customer language**: how buyers describe the problem, the product and the competition in reviews, forums and support tickets.

### Step 5: Save and confirm

Show the completed file, ask what needs adjusting, save it, and update the index. Tell the user: "Other marketing skills will now use this context. Run `/product-marketing-context` to add another product family or update this one."

---

## Sections to capture (per product family)

### 1. Product overview
- One-line description
- What the product is (2–3 sentences)
- Category: the "shelf" customers search on, in their words
- Product type: hardware, software, accessory, bundle
- Lineup: models, tiers, SKUs and variants (color, platform, size)
- Lifecycle: launch date, current stage, successor or end-of-life plans

### 2. Pricing and distribution
- Price band per model and where it sits versus competitors
- Channels: DTC, retailers, marketplaces, regional distribution
- Channel-exclusive or DTC-exclusive models, bundles or colors
- Typical promotions and seasonal windows (holiday, back-to-school, launch)

### 3. Target audience
- Who it's made for (the core user)
- Who usually buys it (often the same person; sometimes a parent, gift-giver or IT buyer)
- Primary use scenario
- Platforms and ecosystems it must work with (PC, console, mobile, other hardware)

### 4. Personas
For each distinct buyer type:
- What they care about
- Their main challenge
- The value we promise them

### 5. Problems and pain points
- The core frustration that sends people shopping
- Why current options fall short
- What it costs them: money, performance, comfort, time, frustration
- Emotional tension: fear of a bad purchase, compatibility doubts, buyer's remorse

### 6. Competitive landscape
- **Direct:** same product type, same problem (for example, one premium wireless headset versus another)
- **Secondary:** different product type, same problem (a headset versus earbuds plus a separate microphone)
- **Indirect:** a different approach entirely (gaming headset versus everyday consumer earbuds)
- How each falls short, and where they beat us (be honest)

### 7. Differentiation
- Key differentiators, each with its proof: spec, test, review or award
- Role of companion software: what it unlocks that competitors' software doesn't
- Why customers choose us, in their words

### 8. Objections and anti-personas
- Top objections that stop a purchase (price, compatibility, comfort, battery, software, durability) and the best answer to each
- Who is **not** a good fit

### 9. Switching dynamics (JTBD four forces)
- **Push:** what's wrong with what they use now
- **Pull:** what attracts them to us
- **Habit:** what keeps them where they are (ecosystem, familiarity, accessories they own)
- **Anxiety:** what worries them about switching

### 10. Customer language
- How they describe the problem (verbatim)
- How they describe us (verbatim)
- Words to use and words to avoid
- Glossary: product and technical terms, written the way customers say them

### 11. Proof points
- Key specs and selling points worth citing, in exact form
- Awards, review scores and rankings, with dates and sources
- Ratings and review volume by channel
- Main value themes with supporting evidence

### 12. Post-purchase and support
- Setup steps and the most common first-week issues
- Top support topics and their best answers
- Accessories, upgrades and software that extend value (attach opportunities)

### 13. Goals
- Business goal for this family (launch sales, DTC revenue, attach rate, satisfaction or NPS)
- Primary conversion action by channel (DTC purchase, retailer click-out, app install, registration)
- Current metrics, if known

---

## Output templates

### Portfolio index (`.claude/product-marketing-context.md`)

```markdown
# Product Marketing Context: Portfolio Index

*Last updated: [date] · Owner: [name/team]*

Brand context: `.claude/brand-guidelines.md`

## Product Families
| Family | One-liner | Stage | File |
|---|---|---|---|
| | | | `.claude/product-context/[family].md` |

**Default family when none is named:**

## Shared Audiences
-

## Shared Competitors
| Competitor | Where they compete | Notes |
|---|---|---|
| | | |

## Channels
**DTC:** · **Retail:** · **Marketplaces:** · **Regions:**

## Companion Software and Services
| Software / service | Attaches to | Role |
|---|---|---|
| | | |
```

### Family file (`.claude/product-context/[family].md`)

```markdown
# Product Context: [Family]

*Last updated: [date] · Owner: [name] · Sources: [documents used]*

## Product Overview
**One-liner:**
**What it is:**
**Category (customer's shelf):**
**Type:**
**Lineup:**
| Model | Price | Key difference | Channels |
|---|---|---|---|
| | | | |
**Lifecycle:**

## Pricing and Distribution
**Price position:**
**Channels:**
**Exclusives:**
**Promotional windows:**

## Target Audience
**Made for:**
**Bought by:**
**Primary scenario:**
**Platforms and compatibility:**

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---|---|---|---|
| | | | |

## Problems and Pain Points
**Core frustration:**
**Why alternatives fall short:**
**What it costs them:**
**Emotional tension:**

## Competitive Landscape
**Direct:** [Competitor product] — falls short because... / beats us on...
**Secondary:**
**Indirect:**

## Differentiation
| Differentiator | Proof |
|---|---|
| | |
**Role of companion software:**
**Why customers choose us:**

## Objections
| Objection | Best answer |
|---|---|
| | |
**Anti-persona:**

## Switching Dynamics
**Push:** · **Pull:** · **Habit:** · **Anxiety:**

## Customer Language
**Problem, in their words:**
- "[verbatim]"
**Us, in their words:**
- "[verbatim]"
**Words to use:** · **Words to avoid:**
| Term | Meaning |
|---|---|
| | |

## Proof Points
**Specs to cite:**
**Awards and reviews:**
| Proof | Source | Date |
|---|---|---|
| | | |
**Ratings by channel:**

## Post-Purchase and Support
**Setup:**
**Top support topics:**
**Attach opportunities:**

## Goals
**Business goal:**
**Conversion action by channel:**
**Current metrics:**

## Open Questions
-
```

---

## Tips

- **One family at a time.** A file per family keeps context precise; skills load only what the task needs.
- **Specs are proof.** For hardware, exact specs, test results and review scores persuade more than adjectives. Capture them precisely.
- **Name the channel.** Most hardware sells through retailers. Note where buyers actually purchase, not just the DTC site.
- **Support is marketing.** Setup and compatibility questions shape satisfaction, reviews and what AI assistants say about the product.
- **Keep confidential work out.** Unannounced products, partner collaborations and internal costs don't belong in shared context files. Add them only after public announcement, or keep them in a private location the user specifies.
