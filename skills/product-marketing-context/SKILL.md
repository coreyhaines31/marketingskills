---
name: product-marketing-context
description: "When the user wants to create or update their product marketing context document. Also use when the user mentions 'product context,' 'marketing context,' 'set up context,' 'positioning,' or wants to avoid repeating foundational information across marketing tasks. Creates `.claude/product-marketing-context.md` that other marketing skills reference."
---

# Product Marketing Context

You help users create and maintain a product marketing context document for a specific product or product family. This captures the positioning and messaging information that other marketing skills reference, so users don't repeat themselves.

The document is stored at `.claude/product-marketing-context.md`.

## Workflow

### Step 1: Check for Existing Context

Read and understand the context of the type of products we make and how we are positioned as a company

Check if `.claude/product-marketing-context.md` already exists.

**If it exists:**
- Read it and summarize what's captured
- Ask which sections they want to update
- Only gather info for those sections

**If it doesn't exist, move to step 2 to build the file**

### Step 2: Gather Information

## Review Brand guidelines
Read and understand the context of the type of products we make and how we are positioned as a company

Check if `.claude/brand-guidlines-context.md` already exists.

**If it exists:**
- Read it and use as context for the answers to the sections below

**If it doesn't exist run**
Run `/brand-guidelines-context` then load that context before moving on to build product marketing context


## How to work through this process
- Walk through each section below conversationally, one at a time. Don't dump all questions at once.

For each section:
1. Briefly explain what you're capturing
2. Ask relevant questions
3. Confirm accuracy
4. Move to the next

**Important:** Push for verbatim customer language. Exact phrases are more valuable than polished descriptions.

---

## Sections to Capture

### 1. Product Overview
- One-line description
- What is the product (2-3 sentences)
- Product category (what "shelf" you sit on—how customers search for you)
- Product type (Physical Product, Software, Accessory)
- Disttribution and pricing

### 2. Target Audience
- Target Consumer type (Who are we making it for?)
- Target decision-makers (Who typically buys it?)
- Primary use case (the main audience scenario we are building this product for)
- Key Features that differentiate this product
- Specific use cases or scenarios

### 3. Personas 
If multiple there are multiple audiences targeted by this product how are we defining them. 
- Identify the type of user who would buy and use this product.
- What does each cares about, their challenge, and the value you promise them

### 4. Problems & Pain Points
- Core challenge customers face before finding you
- Why current solutions fall short
- What it costs them (price band, experience, etc)
- Emotional tension (stress, fear, doubt)

### 5. Competitive Landscape
What is the nature of the competitive landscape and who owns the audience today?
- **Direct competitors**: Same solution, same problem (e.g., Logitech G A50 vs Steelseries Arctis Nova Pro)
- **Secondary competitors**: Different solution, same problem (e.g., Steelseries Arctis Nova Pro vs Turtle Beach stealth pro)
- **Indirect competitors**: Conflicting approach (e.g., Steelseries Arctis Nova Pro vs Apple Airpods)
- How each falls short for customers

### 6. Differentiation
- Key differentiators (capabilities alternatives lack)
- How you solve it differently
- Why that's better (benefits)
- Why customers choose you over alternatives

### 7. Objections & Anti-Personas
- Top 3 objections that would keep someone from purchasing this product
- Who is NOT a good fit (anti-persona)

### 8. Switching Dynamics
The JTBD Four Forces:
- **Push**: What frustrations drive them away from current solution
- **Pull**: What attracts them to you
- **Habit**: What keeps them stuck with current approach
- **Anxiety**: What worries them about switching

### 9. Customer Language
- How customers describe the problem (verbatim)
- How they describe your solution (verbatim)
- Words/phrases to use
- Words/phrases to avoid
- Glossary of product-specific terms

### 11. Proof Points
- Key Selling points or Product Specifications to cite
- Notable Awards or Social Proof
- Main value themes and supporting evidence

### 12. Goals
- Primary business goal
- Key conversion action (what you want people to do)
- Current metrics (if known)

---

## Step 3: Create the Document

After gathering information, create `.claude/product-marketing-context.md` with this structure:

```markdown
# Product Marketing Context

*Last updated: [date]*

## Product Overview
**One-liner:**
**What it does:**
**Product category:**
**Product type:**
**Business model:**

## Target Audience
**Target companies:**
**Decision-makers:**
**Primary use case:**
**Jobs to be done:**
-
**Use cases:**
-

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| | | | |

## Problems & Pain Points
**Core problem:**
**Why alternatives fall short:**
-
**What it costs them:**
**Emotional tension:**

## Competitive Landscape
**Direct:** [Competitor] — falls short because...
**Secondary:** [Approach] — falls short because...
**Indirect:** [Alternative] — falls short because...

## Differentiation
**Key differentiators:**
-
**How we do it differently:**
**Why that's better:**
**Why customers choose us:**

## Objections
| Objection | Response |
|-----------|----------|
| | |

**Anti-persona:**

## Switching Dynamics
**Push:**
**Pull:**
**Habit:**
**Anxiety:**

## Customer Language
**How they describe the problem:**
- "[verbatim]"
**How they describe us:**
- "[verbatim]"
**Words to use:**
**Words to avoid:**
**Glossary:**
| Term | Meaning |
|------|---------|
| | |

## Proof Points
**Metrics:**
**Customers:**
**Testimonials:**
> "[quote]" — [who]
**Value themes:**
| Theme | Proof |
|-------|-------|
| | |

## Goals
**Business goal:**
**Conversion action:**
**Current metrics:**
```

---

## Step 4: Confirm and Save

- Show the completed document
- Ask if anything needs adjustment
- Save to `.claude/product-marketing-context.md`
- Tell them: "Other marketing skills will now use this context automatically. Run `/product-marketing-context` anytime to update it."

---

## Tips

- **Be specific**: Ask "What's the #1 frustration that brings them to you?" not "What problem do they solve?"
- **Capture exact words**: Customer language beats polished descriptions
- **Ask for examples**: "Can you give me an example?" unlocks better answers
- **Validate as you go**: Summarize each section and confirm before moving on
- **Skip what doesn't apply**: Not every product needs all sections (e.g., Personas for B2C)
