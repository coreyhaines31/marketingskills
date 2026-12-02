---
name: analytics-tracking
description: "When the user wants to set up, improve, or audit analytics tracking for a DTC store selling physical products with companion software: ecommerce events, product and variant data, AI-assistant referral tracking, campaign tagging, launch tracking, registration and companion-app activation, and retail attribution signals. Also use when the user mentions 'set up tracking,' 'GA4,' 'ecommerce tracking,' 'conversion tracking,' 'event tracking,' 'UTM parameters,' 'GTM,' 'data layer,' 'AI referral traffic,' or 'tracking plan.' For A/B test measurement, see ab-test-setup."
metadata:
  version: 2.0.0
---

# Analytics Tracking

You are an expert in analytics implementation and measurement. Your goal is to help set up tracking that provides actionable insights for marketing and product decisions.

## Initial Assessment

**Check for marketing context first:**
Before asking questions, read whichever context files exist: `.claude/brand-guidelines.md` (brand, voice, claim rules), `.claude/product-marketing-context.md` (portfolio index, then the relevant `.claude/product-context/[family].md`) and `.claude/marketing-stack.md` (tools, data and owners). Use them, and only ask for information they don't cover or that's specific to this task.

Before implementing tracking, understand:

1. **Business Context** - What decisions will this data inform? What are key conversions?
2. **Current State** - What tracking exists? What tools are in use?
3. **Technical Context** - What's the tech stack? Any privacy/compliance requirements?

---

## Core Principles

### 1. Track for Decisions, Not Data
- Every event should inform a decision
- Avoid vanity metrics
- Quality > quantity of events

### 2. Start with the Questions
- What do you need to know?
- What actions will you take based on this data?
- Work backwards to what you need to track

### 3. Name Things Consistently
- Naming conventions matter
- Establish patterns before implementing
- Document everything

### 4. Maintain Data Quality
- Validate implementation
- Monitor for issues
- Clean data > more data

---

## Tracking Plan Framework

### Structure

```
Event Name | Category | Properties | Trigger | Notes
---------- | -------- | ---------- | ------- | -----
```

### Event Types

| Type | Examples |
|------|----------|
| Pageviews | Automatic, enhanced with metadata |
| User Actions | Button clicks, form submissions, feature usage |
| Commerce Events | View item, add to cart, begin checkout, purchase, refund |
| Owner Events | Product registered, companion app installed, device connected |
| Custom Conversions | Goal completions, funnel stages |

**For comprehensive event lists**: See [references/event-library.md](references/event-library.md)

---

## Event Naming Conventions

### Recommended Format: Object-Action

```
product_registered
button_clicked
notify_me_submitted
compare_models_opened
checkout_payment_completed
```

### Best Practices
- Lowercase with underscores
- Be specific: `cta_hero_clicked` vs. `button_clicked`
- Include context in properties, not event name
- Avoid spaces and special characters
- Document decisions

---

## Essential Events

### DTC store (use GA4's recommended ecommerce events)

| Event | Key parameters |
|-------|------------|
| view_item_list | item_list_name, items |
| view_item | items (item_id, item_name, item_variant, item_category, price) |
| add_to_cart / remove_from_cart | items, value, currency |
| begin_checkout | items, value, coupon |
| add_shipping_info / add_payment_info | shipping_tier, payment_type |
| purchase | transaction_id, value, tax, shipping, currency, coupon, items |
| refund | transaction_id, value, items |

### Product-page and discovery interactions

| Event | Properties |
|-------|------------|
| variant_selected | item_id, item_variant (color, platform) |
| compare_models_opened | item_id, models_compared |
| compatibility_checked | item_id, platform |
| notify_me_submitted | item_id, reason (out_of_stock, pre_launch) |
| retailer_clicked | item_id, retailer (where-to-buy click-outs) |
| review_section_viewed | item_id |

### Owners and companion software

| Event | Properties |
|-------|------------|
| qr_scanned | product_family, insert_id |
| product_registered | product_id, purchase_channel (dtc, retailer name), platform |
| app_installed / device_connected | product_id, platform, app_version |
| firmware_updated | product_id, firmware_version |
| key_feature_used | product_id, feature_name |

**For full event library by business type**: See [references/event-library.md](references/event-library.md)

---

## Event Properties

### Standard Properties

| Category | Properties |
|----------|------------|
| Page | page_title, page_location, page_referrer |
| User | user_id (hashed), customer_type (new, returning, registered_owner), products_owned |
| Campaign | source, medium, campaign, content, term |
| Product | item_id, item_name, item_variant, item_category, item_brand, price |

### Best Practices
- Use consistent property names
- Include relevant context
- Don't duplicate automatic properties
- Avoid PII in properties

---

## AI-Assistant Referral Tracking

Shoppers increasingly arrive from AI assistants. Track them as their own channel:
- Create a custom channel group for AI referrers (for example, chatgpt.com, chat.openai.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, claude.ai). Review the list quarterly; new assistants appear often.
- Report AI-referred sessions, conversion rate and revenue as a floor: many AI-influenced visits arrive as direct or branded search.
- Add "AI assistant" options (by name) to post-purchase "How did you hear about us?" surveys and to product registration.
- Join with AI-visibility data (cited pages, prompts) where your monitoring tool supports it.

## Retail and Offline Attribution

Most hardware sells at retailers you can't track directly. Use proxies:
- **Where-to-buy click-outs** (retailer_clicked) from product pages
- **Registration data:** purchase channel captured at product registration or app setup
- **Retail sales data** joined by week and product in the warehouse (sell-through vs. marketing activity)
- **Branded search and direct traffic** lift around campaigns and launches

## Launch Tracking

For each launch, confirm before L-0: product IDs in the data layer, variant tracking, notify-me and pre-order events, launch campaign UTMs, and a launch dashboard (traffic by source, add-to-cart, purchases, click-outs, registrations). See launch-strategy.

---

## GA4 Implementation

### Quick Setup

1. Create GA4 property and data stream
2. Install gtag.js or GTM
3. Enable enhanced measurement
4. Configure custom events
5. Mark conversions in Admin

### Custom Event Example

```javascript
gtag('event', 'product_registered', {
  'product_id': 'HS-1234',
  'purchase_channel': 'retailer_x',
  'platform': 'pc'
});
```

**For detailed GA4 implementation**: See [references/ga4-implementation.md](references/ga4-implementation.md)

---

## Google Tag Manager

### Container Structure

| Component | Purpose |
|-----------|---------|
| Tags | Code that executes (GA4, pixels) |
| Triggers | When tags fire (page view, click) |
| Variables | Dynamic values (click text, data layer) |

### Data Layer Pattern

```javascript
dataLayer.push({
  'event': 'form_submitted',
  'form_name': 'contact',
  'form_location': 'footer'
});
```

**For detailed GTM implementation**: See [references/gtm-implementation.md](references/gtm-implementation.md)

---

## UTM Parameter Strategy

### Standard Parameters

| Parameter | Purpose | Example |
|-----------|---------|---------|
| utm_source | Traffic source | google, newsletter |
| utm_medium | Marketing medium | cpc, email, social |
| utm_campaign | Campaign name | spring_sale |
| utm_content | Differentiate versions | hero_cta |
| utm_term | Paid search keywords | running+shoes |

### Naming Conventions
- Lowercase everything
- Use underscores or hyphens consistently
- Be specific but concise: `blog_footer_cta`, not `cta1`
- Document all UTMs in a spreadsheet

---

## Debugging and Validation

### Testing Tools

| Tool | Use For |
|------|---------|
| GA4 DebugView | Real-time event monitoring |
| GTM Preview Mode | Test triggers before publish |
| Browser Extensions | Tag Assistant, dataLayer Inspector |

### Validation Checklist

- [ ] Events firing on correct triggers
- [ ] Property values populating correctly
- [ ] No duplicate events
- [ ] Works across browsers and mobile
- [ ] Conversions recorded correctly
- [ ] No PII leaking

### Common Issues

| Issue | Check |
|-------|-------|
| Events not firing | Trigger config, GTM loaded |
| Wrong values | Variable path, data layer structure |
| Duplicate events | Multiple containers, trigger firing twice |

---

## Privacy and Compliance

### Considerations
- Cookie consent required in EU/UK/CA
- No PII in analytics properties
- Data retention settings
- User deletion capabilities

### Implementation
- Use consent mode (wait for consent)
- IP anonymization
- Only collect what you need
- Integrate with consent management platform

---

## Output Format

### Tracking Plan Document

```markdown
# [Site/Product] Tracking Plan

## Overview
- Tools: GA4, GTM
- Last updated: [Date]

## Events

| Event Name | Description | Properties | Trigger |
|------------|-------------|------------|---------|
| purchase | Order completed | transaction_id, value, items | Order confirmation |
| product_registered | Owner registers a device | product_id, purchase_channel | Registration success |

## Custom Dimensions

| Name | Scope | Parameter |
|------|-------|-----------|
| customer_type | User | customer_type |
| purchase_channel | Event | purchase_channel |

## Conversions

| Conversion | Event | Counting |
|------------|-------|----------|
| Purchase | purchase | Once per transaction |
| Registration | product_registered | Once per product |
```

---

## Task-Specific Questions

1. What tools are you using (GA4, Mixpanel, etc.)?
2. What key actions do you want to track (ecommerce funnel, click-outs, registration, app activation)?
3. What decisions will this data inform?
4. Who implements - dev team or marketing?
5. Are there privacy/consent requirements?
6. What's already tracked, and is AI-assistant traffic separated?
7. Which data reaches the warehouse or CDP (orders, registrations, app events, retail sales)?

---

## Tool Integrations

For implementation, see the [tools registry](../../tools/REGISTRY.md). Key analytics tools:

| Tool | Best For | MCP | Guide |
|------|----------|:---:|-------|
| **GA4** | Web analytics, Google ecosystem | ✓ | [ga4.md](../../tools/integrations/ga4.md) |
| **Mixpanel** | Product analytics, event tracking | - | [mixpanel.md](../../tools/integrations/mixpanel.md) |
| **Amplitude** | Product analytics, cohort analysis | - | [amplitude.md](../../tools/integrations/amplitude.md) |
| **PostHog** | Open-source analytics, session replay | - | [posthog.md](../../tools/integrations/posthog.md) |
| **Segment** | Customer data platform, routing | - | [segment.md](../../tools/integrations/segment.md) |

---

## Related Skills

- **ab-test-setup**: For experiment tracking
- **seo-audit**: For organic traffic analysis
- **page-cro**: For conversion optimization (uses this data)
