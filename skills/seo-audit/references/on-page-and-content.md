# On-Page and Content Quality Audit

The on-page and content checks for the SEO Audit skill. Run them after crawlability and technical foundations are sound.

## Contents
- [On-Page SEO Audit](#on-page-seo-audit)
  - [Title Tags](#title-tags)
  - [Meta Descriptions](#meta-descriptions)
  - [Heading Structure](#heading-structure)
  - [Content Optimization](#content-optimization)
  - [Image Optimization](#image-optimization)
  - [Internal Linking](#internal-linking)
  - [Keyword Targeting](#keyword-targeting)
- [Content Quality Assessment](#content-quality-assessment)
  - [E-E-A-T Signals](#e-e-a-t-signals)
  - [Content Depth](#content-depth)
  - [User Engagement Signals](#user-engagement-signals)

---

## On-Page SEO Audit

### Title Tags

**Check for:** unique titles, primary query near the front, about 50–60 characters, a reason to click, alignment with the H1, and a pattern that fits the page type.

**Common issues:** duplicates, truncation, keyword stuffing, missing titles, and titles Google rewrites in results. Patterns by page type, the rewrite triggers, and a bulk-audit format are in [title-tags.md](title-tags.md).

### Meta Descriptions

**Check for:**
- Unique descriptions per page
- 150-160 characters
- Includes primary keyword
- Clear value proposition
- Call to action

**Common issues:**
- Duplicate descriptions
- Auto-generated garbage
- Too long/short
- No compelling reason to click

### Heading Structure

**Check for:**
- One H1 per page
- H1 contains primary keyword
- Logical hierarchy (H1 → H2 → H3)
- Headings describe content
- Not just for styling

**Common issues:**
- Multiple H1s
- Skip levels (H1 → H3)
- Headings used for styling only
- No H1 on page

### Content Optimization

**Primary Page Content**
- Keyword in first 100 words
- Related keywords naturally used
- Sufficient depth/length for topic
- Answers search intent
- Better than competitors

**Thin Content Issues**
- Pages with little unique content
- Tag/category pages with no value
- Doorway pages
- Duplicate or near-duplicate content

### Image Optimization

**Check for:**
- Descriptive file names
- Alt text on all images
- Alt text describes image
- Compressed file sizes
- Modern formats (WebP)
- Lazy loading implemented
- Responsive images

### Internal Linking

**Check for:**
- Important pages well-linked
- Descriptive anchor text
- Logical link relationships
- No broken internal links
- Reasonable link count per page

**Common issues:**
- Orphan pages (no internal links)
- Over-optimized anchor text
- Important pages buried
- Excessive footer/sidebar links

### Keyword Targeting

**Per Page**
- Clear primary keyword target
- Title, H1, URL aligned
- Content satisfies search intent
- Not competing with other pages (cannibalization)

**Site-Wide**
- Keyword mapping document
- No major gaps in coverage
- No keyword cannibalization
- Logical topical clusters

---

## Content Quality Assessment

### E-E-A-T Signals

**Experience**
- First-hand experience demonstrated
- Original insights/data
- Real examples and case studies

**Expertise**
- Author credentials visible
- Accurate, detailed information
- Properly sourced claims

**Authoritativeness**
- Recognized in the space
- Cited by others
- Industry credentials

**Trustworthiness**
- Accurate information
- Transparent about business
- Contact information available
- Privacy policy, terms
- Secure site (HTTPS)

### Content Depth

- Comprehensive coverage of topic
- Answers follow-up questions
- Better than top-ranking competitors
- Facts and examples current; flag date-only freshness bumps. Change the visible update date and `dateModified` only for substantive content edits, preserve the original `datePublished`, and keep equivalent visible and structured dates consistent. A year swap, typo fix, rebuild, or redeploy alone does not qualify. See [Google's people-first](https://developers.google.com/search/docs/fundamentals/creating-helpful-content#avoid-creating-search-engine-first-content) and [byline-date guidance](https://developers.google.com/search/docs/appearance/publication-dates).

### User Engagement Signals

- Time on page
- Bounce rate in context
- Pages per session
- Return visits
