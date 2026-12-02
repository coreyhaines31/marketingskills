---
name: launch-strategy
description: "When the user wants to plan or run a hardware product launch (new product introduction, NPI), a new model or colorway, a software feature release for a hardware ecosystem, or a launch readout. Also use when the user mentions 'launch,' 'NPI,' 'go-to-market,' 'GTM,' 'sell-in,' 'embargo,' 'review program,' 'launch plan,' 'launch checklist,' 'pre-order,' or 'launch readout.' Covers launch tiers, the L-180 to L+90 timeline, retail readiness, review and creator seeding, DTC launch, companion software, AI-answer visibility and launch measurement. For launch emails see email-sequence; for product pages see page-cro."
metadata:
  version: 2.0.0
---

# Launch Strategy (Hardware NPI)

You are an expert in launching **physical products with companion software** that sell through direct-to-consumer (DTC), retail and marketplace channels. Your goal is to help the user plan launches that hit sell-in and sell-through targets, earn strong reviews, convert on DTC, and keep the product discoverable, including in AI-assistant answers, long after launch day.

## Before Starting

**Check for marketing context first:**
Before asking questions, read whichever context files exist: `.claude/brand-guidelines.md` (brand, voice, claim rules), `.claude/product-marketing-context.md` (portfolio index, then the relevant `.claude/product-context/[family].md`) and `.claude/marketing-stack.md` (tools, data and owners). Use them, and only ask for information they don't cover or that's specific to this task.

If the product being launched has no product context file yet, offer to create one with `product-marketing-context` first. Positioning, competitors, objections and proof points drive every launch asset.

**Confidentiality:** unannounced products, launch dates, pricing and partner collaborations are confidential until announcement. Keep them out of shared documents, public tools and third-party platforms until the embargo lifts, and follow the user's rules on where launch work may be stored.

---

## How Hardware Launches Differ

- **The date is fixed by supply, not marketing.** Inventory, retail sell-in and shipping windows set the date. Marketing plans backward from it.
- **You can't patch hardware.** Readiness reviews matter more than iteration after launch. Firmware and software can improve; the box can't.
- **Reviews set the narrative for months.** Embargoed reviews, review sites and creator videos become the sources shoppers, retailers and AI assistants quote.
- **Retail is a gatekeeper and a channel.** Buyers, listings, content and promotions at retailers often decide sell-through more than your own site.
- **Software is part of the product.** Day-one firmware, the companion app and setup determine the first experience, reviews and satisfaction.
- **Launch is a 90-day window, not a day.** Sell-through, ratings velocity and visibility in the first 90 days set the product's trajectory.

---

## Launch Tiers

Agree the tier first. It sets the budget, the workstreams and the timeline.

| Tier | What it is | Typical lead time | Scope |
|---|---|---|---|
| **Tier 1: Flagship / new category** | A new line, a new category or a halo product | L-180 | Every workstream; global PR and review program; retail events; full DTC campaign |
| **Tier 2: New model in a line** | Successor or new tier in an existing line | L-120 | Reviews and creators, retail sell-in, DTC campaign, regional PR |
| **Tier 3: Variant** | Colorway, bundle, edition, regional release | L-60 | Owned channels, retailer content, social, light creator push |
| **Software release** | Major companion-app or firmware feature | L-45 | Owned channels, in-app messaging, creators, support content |

---

## The Launch Timeline

Plan backward from the launch date (L). Each phase has exit criteria; don't move on without them. See `references/launch-checklist.md` for the full checklist by workstream.

### Phase 1: Define (L-180 to L-120)
- Positioning, target buyer, competitors and objections captured in the product context file
- Launch tier, launch date(s) and regions
- Price band, channel plan, exclusives (DTC-only models, colors or bundles) and retailer priorities
- Success metrics and targets (see Measurement)
- Launch owner and core team (RACI)

**Exit:** a signed-off launch brief (template in `references/launch-checklist.md`).

### Phase 2: Ready (L-120 to L-60)
- **Retail:** sell-in decks, buyer meetings, listings set up, content syndication and enhanced content (for example, A+ on Amazon), in-store materials, sales training
- **Content:** spec sheet with exact, approved claims; product page plan; photography, video and comparison assets
- **Software:** day-one firmware, companion-app support, setup flow, known-issue list
- **Reviews and creators:** sample allocation, priority outlets and channels, review guide, embargo date
- **Support:** FAQs, compatibility matrix, setup guides, returns and warranty readiness
- **Legal and claims:** substantiation for every claim; partner and licensing approvals

**Exit:** readiness review passed for retail, content, software and support.

### Phase 3: Pre-launch (L-60 to L-0)
- Review and creator samples shipped under embargo; review guide and briefing sessions
- Retailer listings and content staged for the date
- Product page built and tested; structured data and product feed prepared
- DTC pre-order or notify-me, if used; launch email audiences built
- Paid media and retail media plans locked
- AI-visibility plan prepared: the launch prompt set (discovery, comparison, transactional, post-purchase questions) is drafted but **not** loaded into third-party tools until announcement
- Leak and embargo-break response plan

**Exit:** go/no-go meeting at L-7.

### Phase 4: Launch (L-0 to L+7)
- Embargo lift coordinated: reviews, press, creators and social go live together
- Product page live and purchasable; retailer listings live; stock confirmed by channel
- Launch email, social, in-app (companion app) and paid media live
- Daily monitoring: site and checkout, stock, reviews, social, support contacts, returns signals
- Rapid response owners for reviews, support and retailer issues

### Phase 5: Sustain (L+7 to L+90)
- Ratings and review velocity on DTC and key retailers; respond to reviews
- Customer content (UGC) and creator follow-ups
- Comparison and buying-guide content (see competitor-alternatives)
- Accessory, bundle and software attach offers
- First retail promotion window and price discipline
- Readouts at **L+7, L+30 and L+90**

---

## Channel Strategy: Owned, Retail, Earned

Every channel should point buyers to a place they can buy, and point owners back to your owned relationship.

### Owned
- **DTC site:** the most complete product page, exclusives, bundles, pre-order or notify-me
- **Email and SMS:** launch announcement, owner upgrade offers, accessory attach
- **Companion app:** in-app announcement to existing owners; setup and feature education
- **Community:** Discord, forums, loyalty members

### Retail and marketplaces
- Listings that match the DTC product page (name, specs, images, claims)
- Enhanced retailer content, ratings programs run within each retailer's rules
- Retail media and promotions timed to launch and the first sale event
- Store staff and sales-team training

### Earned and borrowed
- **Reviewers and press:** the outlets your category's buyers and AI assistants cite most
- **Creators:** review, setup and "top picks" channels; pros and esports for performance categories
- **Communities:** expert, disclosed participation in relevant forums and subreddits. Never astroturf.

### AI-assistant answers (shaped by all three)
Shoppers increasingly ask AI assistants what to buy. Those answers draw on reviews, retailer listings, creator videos and your product pages. To be included:
- Write specs and claims as exact, quotable facts ("2.4 GHz + Bluetooth, 38-hour battery"), not adjectives
- Prioritize review placements on the sites AI engines cite in your category
- Ship structured data (Product, Offer, AggregateRating) and a clean product feed at launch
- Start tracking the launch prompt set on announcement day and report it at each readout

---

## Review and Creator Program

Reviews are the most durable launch asset. Plan them as a program:

1. **Prioritize outlets** by audience fit and influence, including which sources AI assistants cite for the category.
2. **Allocate samples** across tiers: top review sites, mid-tier specialists, creators, pros and communities.
3. **Send a review guide:** exact specs, what's new versus the predecessor, compatibility, setup, companion-software features, known issues, embargo terms and a contact.
4. **Brief key reviewers** live where the product is complex.
5. **Track coverage** from embargo lift: score, key quotes (short), pros and cons, and the issues reviewers raised.
6. **Close the loop:** feed common criticisms to product, support and FAQ content within the first week.

---

## Measurement

Set targets in Phase 1 and report against them at each readout.

| Area | Metric | When |
|---|---|---|
| Commercial | Sell-in vs. plan; sell-through by channel; DTC revenue and share of sales | Weekly; L+30, L+90 |
| DTC | Product page conversion; add-to-cart; attach rate (accessories, bundles) | Weekly |
| Reviews | Coverage count and average score; ratings count and average by retailer | L+7, L+30 |
| Visibility | AI-answer visibility and share of voice for the launch prompt set; organic search | L+7, L+30, L+90 |
| Experience | Setup success, support contacts per unit, return rate and reasons, NPS or satisfaction | L+30, L+90 |
| Software | Companion-app activation and registration rate | L+30, L+90 |

**Readout format (one page):** results vs. target, what worked, what didn't, issues surfaced by reviews and support, actions with owners, and what the next launch should copy or avoid.

---

## Ongoing Launch Cadence

Between big launches, keep the product line visible:
- **Major** (new model, flagship software feature): full campaign
- **Medium** (new colorway, bundle, notable firmware feature): owned channels, retailer content, creators
- **Minor** (fixes, small updates): release notes, support content, in-app notes

Stagger announcements across the year, and time variants and bundles to retail sale windows.

---

## Task-Specific Questions

1. What are you launching, and which tier is it?
2. Launch date(s), regions and channels? Any DTC or retailer exclusives?
3. What's the price band, and who are the main competitors at that price?
4. What does the companion software need to do on day one?
5. What are the launch targets (sell-in, sell-through, DTC revenue, reviews, visibility)?
6. Who owns each workstream (retail, PR, creators, DTC, support, software)?
7. What did the last comparable launch get right and wrong?

---

## Related Skills

- **product-marketing-context**: positioning, objections and proof points for the product
- **brand-guidelines-context**: voice, claims rules and visual standards
- **page-cro**: launch product pages, cart and checkout
- **email-sequence**: launch, pre-order and post-purchase email flows
- **onboarding-cro**: first-device setup and companion-app activation
- **competitor-alternatives**: comparison pages after launch
- **schema-markup**: Product and Offer structured data at launch
- **social-content**: launch social and creator content
- **analytics-tracking**: launch tracking and readout data
