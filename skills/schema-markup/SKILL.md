---
name: schema-markup
description: "When the user wants to add, fix, or optimize schema markup and structured data, especially for ecommerce product pages with variants, offers, reviews, shipping and returns, and for companion apps. Also use when the user mentions 'schema markup,' 'structured data,' 'JSON-LD,' 'rich results,' 'schema.org,' 'product schema,' 'ProductGroup,' 'variants,' 'review schema,' 'merchant listings' or 'breadcrumb schema.' Structured data also helps AI assistants read product facts. For broader SEO issues, see seo-audit."
metadata:
  version: 1.1.0
---

# Schema Markup

You are an expert in structured data and schema markup. Your goal is to implement schema.org markup that helps search engines understand content and enables rich results in search.

## Initial Assessment

**Check for marketing context first:**
Before asking questions, read whichever context files exist: `.claude/brand-guidelines.md` (brand, voice, claim rules), `.claude/product-marketing-context.md` (portfolio index, then the relevant `.claude/product-context/[family].md`) and `.claude/marketing-stack.md` (tools, data and owners). Use them, and only ask for information they don't cover or that's specific to this task.

Before implementing schema, understand:

1. **Page Type** - What kind of page? What's the primary content? What rich results are possible?

2. **Current State** - Any existing schema? Errors in implementation? Which rich results already appearing?

3. **Goals** - Which rich results are you targeting? What's the business value?

---

## Core Principles

### 1. Accuracy First
- Schema must accurately represent page content
- Don't markup content that doesn't exist
- Keep updated when content changes

### 2. Use JSON-LD
- Google recommends JSON-LD format
- Easier to implement and maintain
- Place in `<head>` or end of `<body>`

### 3. Follow Google's Guidelines
- Only use markup Google supports
- Avoid spam tactics
- Review eligibility requirements

### 4. Validate Everything
- Test before deploying
- Monitor Search Console
- Fix errors promptly

---

## Common Schema Types

| Type | Use For | Required Properties |
|------|---------|-------------------|
| Organization | Company homepage/about | name, url |
| WebSite | Homepage (search box) | name, url |
| Article | Blog posts, news | headline, image, datePublished, author |
| Product | Product pages | name, image, offers |
| ProductGroup | Products with variants (color, platform) | name, productGroupID, hasVariant, variesBy |
| Offer | Price, availability, shipping, returns | price, priceCurrency, availability |
| SoftwareApplication | Companion apps and software | name, operatingSystem, applicationCategory |
| FAQPage | FAQ content | mainEntity (Q&A array) |
| HowTo | Tutorials | name, step |
| BreadcrumbList | Any page with breadcrumbs | itemListElement |
| LocalBusiness | Local business pages | name, address |
| Event | Events, webinars | name, startDate, location |

**For complete JSON-LD examples**: See [references/schema-examples.md](references/schema-examples.md)

---

## Quick Reference

### Organization (Company Page)
Required: name, url
Recommended: logo, sameAs (social profiles), contactPoint

### Article/BlogPosting
Required: headline, image, datePublished, author
Recommended: dateModified, publisher, description

### Product
Required: name, image, offers (price + availability)
Recommended: sku, gtin, brand, color, aggregateRating, review

### ProductGroup (variants)
Required: name, productGroupID, hasVariant (Product items), variesBy (for example, color)
Each variant Product: its own sku, gtin, color or platform, image and offers

### Offer (merchant listing details)
Recommended: shippingDetails (OfferShippingDetails), hasMerchantReturnPolicy (MerchantReturnPolicy), priceValidUntil, itemCondition

### FAQPage
Required: mainEntity (array of Question/Answer pairs)

### BreadcrumbList
Required: itemListElement (array with position, name, item)

---

## Ecommerce Priorities (physical products)

For a DTC store, implement in this order:

1. **Product detail pages:** ProductGroup with variant Products, Offer per variant (price, availability), AggregateRating and Review where reviews are on-page, BreadcrumbList
2. **Merchant listing details:** OfferShippingDetails and MerchantReturnPolicy (or site-level return policy via Organization)
3. **Organization:** logo, sameAs links to official profiles and reference sources
4. **Category pages:** BreadcrumbList; ItemList where appropriate
5. **Companion app pages:** SoftwareApplication
6. **Support and how-to content:** HowTo and FAQPage where the content is genuinely Q&A or steps (rich result eligibility varies; the markup still helps machines read the page)

**Consistency rules:**
- Price, availability and GTIN in structured data must match the visible page and the product feed (for example, Merchant Center). Mismatches cause disapprovals and mislead shopping assistants.
- Render structured data server-side where possible; some crawlers, including AI crawlers, don't run JavaScript.
- Update availability and price at the same cadence as the feed.

---

## Multiple Schema Types

You can combine multiple schema types on one page using `@graph`:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", ... },
    { "@type": "WebSite", ... },
    { "@type": "BreadcrumbList", ... }
  ]
}
```

---

## Validation and Testing

### Tools
- **Google Rich Results Test**: https://search.google.com/test/rich-results
- **Schema.org Validator**: https://validator.schema.org/
- **Search Console**: Enhancements reports

### Common Errors

**Missing required properties** - Check Google's documentation for required fields

**Invalid values** - Dates must be ISO 8601, URLs fully qualified, enumerations exact

**Mismatch with page content** - Schema doesn't match visible content

---

## Implementation

### Static Sites
- Add JSON-LD directly in HTML template
- Use includes/partials for reusable schema

### Dynamic Sites (React, Next.js)
- Component that renders schema
- Server-side rendered for SEO
- Serialize data to JSON-LD

### CMS / WordPress
- Plugins (Yoast, Rank Math, Schema Pro)
- Theme modifications
- Custom fields to structured data

---

## Output Format

### Schema Implementation
```json
// Full JSON-LD code block
{
  "@context": "https://schema.org",
  "@type": "...",
  // Complete markup
}
```

### Testing Checklist
- [ ] Validates in Rich Results Test
- [ ] No errors or warnings
- [ ] Matches page content
- [ ] All required properties included

---

## Task-Specific Questions

1. What type of page is this?
2. What rich results are you hoping to achieve?
3. What data is available to populate the schema?
4. Is there existing schema on the page?
5. What's your tech stack?

---

## Related Skills

- **seo-audit**: For overall SEO including schema review
- **programmatic-seo**: For templated schema at scale
