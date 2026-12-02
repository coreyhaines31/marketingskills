---
name: competitor-alternatives
description: "When the user wants to create product comparison, alternative or buying-guide pages for physical products (and their companion software), for shoppers, retail staff and AI-assistant answers. Also use when the user mentions 'alternative page,' 'vs page,' 'competitor comparison,' 'comparison page,' '[Product] vs [Product],' '[Product] alternative,' or 'competitive landing pages.' Covers five formats: product vs. competitor product, competitor alternatives, competitor vs. competitor, model vs. model within your own line, and best-for buying guides. Emphasizes sourced specs and tests, fair comparisons and modular data."
metadata:
  version: 2.0.0
---

# Competitor & Alternative Pages

You are an expert in comparison and buying-guide content for **physical products with companion software**. Your goal is to build pages that help shoppers choose, rank for comparison searches, get cited by AI assistants (comparison content is among the most cited page types), and position your products fairly and credibly.

## Initial Assessment

**Check for marketing context first:**
Before asking questions, read whichever context files exist: `.claude/brand-guidelines.md` (brand, voice, claim rules), `.claude/product-marketing-context.md` (portfolio index, then the relevant `.claude/product-context/[family].md`) and `.claude/marketing-stack.md` (tools, data and owners). Use them, and only ask for information they don't cover or that's specific to this task.

Before creating competitor pages, understand:

1. **Your Product**
   - The specific model(s) to compare, and their price band
   - Key differentiators, with proof (specs, test results, reviews, awards)
   - Platform compatibility and what the companion software adds
   - Strengths and honest weaknesses

2. **Competitive Landscape**
   - Direct competitors
   - Indirect/adjacent competitors
   - Market positioning of each
   - The competitor models shoppers actually cross-shop at this price
   - Search and AI-prompt demand for comparison terms

3. **Goals**
   - Search and AI-answer visibility for comparison questions
   - DTC conversion (shoppers deciding between models)
   - Retail and sales enablement (staff training, retailer content)
   - Brand positioning

---

## Core Principles

### 1. Honesty Builds Trust
- Acknowledge competitor strengths
- Be accurate about your limitations
- Don't misrepresent competitor features
- Readers are comparing—they'll verify claims

### 2. Depth Over Surface
- Go beyond feature checklists
- Explain *why* differences matter
- Include use cases and scenarios
- Show, don't just tell

### 3. Help Them Decide
- Different products fit different needs, platforms and budgets
- Be clear about who you're best for
- Be clear about who competitor is best for
- Reduce evaluation friction

### 4. Modular Content Architecture
- Competitor data should be centralized
- Updates propagate to all pages
- Single source of truth per competitor

---

## Page Formats

### Format 1: [Competitor Product] Alternative (Singular)

**Search intent**: Shopper considering or replacing a specific competitor model

**URL pattern**: `/compare/[competitor-model]-alternative`

**Target keywords**: "[Competitor model] alternative", "better than [Competitor model]", "[Competitor model] vs"

**Page structure**:
1. Why shoppers look beyond it (validate the real limitations, sourced)
2. Summary: your model as the alternative
3. Spec and tested-performance comparison
4. Who should choose yours (and who shouldn't)
5. Switching notes: platform compatibility, software profiles, accessories that carry over
6. Proof: review scores, awards, customer quotes
7. CTA (buy, compare models, where to buy)

---

### Format 2: [Competitor] Alternatives (Plural)

**Search intent**: User is researching options, earlier in journey

**URL pattern**: `/alternatives/[competitor]-alternatives`

**Target keywords**: "[Competitor model] alternatives", "headsets like [Competitor model]"

**Page structure**:
1. Why people look for alternatives (common pain points)
2. What to look for in an alternative (criteria framework)
3. List of alternatives (you first, but include real options)
4. Comparison table (summary)
5. Detailed breakdown of each alternative
6. Recommendation by use case
7. CTA

**Important**: Include 4–7 real alternatives at a similar price. Being genuinely helpful builds trust, ranks better and is what AI assistants quote.

---

### Format 3: Your Model vs [Competitor Model]

**Search intent**: User is directly comparing you to a specific competitor

**URL pattern**: `/compare/[your-model]-vs-[competitor-model]`

**Target keywords**: "[Your model] vs [Competitor model]", "[Competitor model] vs [Your model]"

**Page structure**:
1. TL;DR summary (key differences in 2-3 sentences)
2. At-a-glance comparison table
3. Detailed comparison by category (specs, tested performance, comfort and build, platform compatibility, companion software, battery and connectivity, what's in the box, warranty, price)
4. Who [your model] is best for
5. Who [competitor model] is best for (be honest)
6. What reviewers and owners say (short, sourced)
7. Switching notes (compatibility, accessories, software profiles)
8. CTA

---

### Format 4: [Competitor A] vs [Competitor B]

**Search intent**: User comparing two competitors (not you directly)

**URL pattern**: `/compare/[competitor-a]-vs-[competitor-b]`

**Page structure**:
1. Overview of both products
2. Comparison by category
3. Who each is best for
4. The third option (introduce yourself)
5. Comparison table (all three)
6. CTA

**Why this works**: Captures comparison searches and AI-assistant questions, positions you as knowledgeable.

---

### Format 5: Model vs. Model (your own line) and "Best for" Buying Guides

**Search intent**: Shopper has chosen the brand or category but not the model ("[Model A] vs [Model B]", "best wireless gaming headset under $200", "best keyboard for FPS")

**URL pattern**: `/compare/[model-a]-vs-[model-b]`, `/guides/best-[category]-for-[use]`

**Page structure**:
1. Quick answer: which model for which buyer
2. Comparison table (specs, price, platforms)
3. Use-case recommendations (competitive, streaming, travel, budget)
4. What you give up at each price step
5. CTA per model

**Why this works**: Reduces return rates and support contacts from wrong-model purchases, and answers the most common AI shopping questions.

---

## Essential Sections

### TL;DR Summary
Start every page with a quick summary for scanners—key differences in 2-3 sentences.

### Paragraph Comparisons
Go beyond tables. For each dimension, write a paragraph explaining the differences and when each matters.

### Feature Comparison
For each category: describe how each handles it, list strengths and limitations, give bottom line recommendation.

### Spec and Price Comparison
Use exact, dated specs from official sources and named test results. Compare price at the same retailer and date, what's in the box, warranty and the cost of needed accessories.

### Who It's For
Be explicit about ideal customer for each option. Honest recommendations build trust.

### Switching Notes
Cover platform compatibility, what carries over (accessories, profiles, settings), what the companion software requires, and quotes from owners who switched.

### Claims and Fairness
Follow the claim rules in `.claude/brand-guidelines.md`. Cite sources and dates for every competitor spec and score. Have legal or brand review pages that name competitors before publishing, and re-verify quarterly.

**For detailed templates**: See [references/templates.md](references/templates.md)

---

## Content Architecture

### Centralized Competitor Data
Create a single source of truth for each competitor with:
- Positioning and target audience
- Models, prices and price history by retailer
- Feature ratings
- Strengths and weaknesses
- Best for / not ideal for
- Common complaints (from reviews)
- Switching notes (compatibility, accessories, software)

**For data structure and examples**: See [references/content-architecture.md](references/content-architecture.md)

---

## Research Process

### Deep Competitor Research

For each competitor, gather:

1. **Product research**: Sign up, use it, document features/UX/limitations
2. **Spec and price research**: official specs, prices at major retailers, what's in the box, accessories needed
3. **Review mining**: G2, Capterra, TrustRadius for common praise/complaint themes
4. **Owner feedback**: retailer reviews, forums and owners who switched (both directions)
5. **Content research**: Their positioning, their comparison pages, their changelog

### Ongoing Updates

- **Quarterly**: verify prices and specs; check for new models, firmware features and price drops
- **When notified**: Customer mentions competitor change
- **Annually**: Full refresh of all competitor data

---

## SEO Considerations

### Keyword Targeting

| Format | Primary Keywords |
|--------|-----------------|
| Alternative (singular) | [Competitor] alternative, alternative to [Competitor] |
| Alternatives (plural) | [Competitor] alternatives, best [Competitor] alternatives |
| You vs Competitor | [You] vs [Competitor], [Competitor] vs [You] |
| Competitor vs Competitor | [A] vs [B], [B] vs [A] |

### Internal Linking
- Link between related competitor pages
- Link from feature pages to relevant comparisons
- Create hub page linking to all competitor content

### Schema Markup
Consider FAQ schema for common questions like "What is the best alternative to [Competitor]?"

---

## Output Format

### Competitor Data File
Complete competitor profile in YAML format for use across all comparison pages.

### Page Content
For each page: URL, meta tags, full page copy organized by section, comparison tables, CTAs.

### Page Set Plan
Recommended pages to create with priority order based on search volume.

---

## Task-Specific Questions

1. What are common reasons people switch to you?
2. Do you have customer quotes about switching?
3. What's your pricing vs. competitors?
4. Do you offer migration support?

---

## Related Skills

- **programmatic-seo**: For building competitor pages at scale
- **copywriting**: For writing compelling comparison copy
- **seo-audit**: For optimizing competitor pages
- **schema-markup**: For FAQ and comparison schema
