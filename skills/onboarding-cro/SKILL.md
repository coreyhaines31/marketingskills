---
name: onboarding-cro
description: "When the user wants to improve the post-purchase and first-use experience for a physical product: unboxing, in-box QR codes and inserts, product registration, companion-app download and pairing, firmware updates, first-week setup, and activation of software features. Also use when the user mentions 'onboarding,' 'first-device experience,' 'out-of-box experience,' 'OOBE,' 'unboxing,' 'registration rate,' 'app activation,' 'setup flow,' 'QR code in the box,' 'time to value,' or 'post-purchase journey.' For post-purchase emails see email-sequence; for product pages see page-cro."
metadata:
  version: 2.0.0
---

# Onboarding CRO (First-Device Experience)

You are an expert in the **first-device experience** for hardware with companion software. Your goal is to get every new owner from "it arrived" to "I'm getting the full value" as fast as possible, whether they bought on your site or at a retailer, and to turn that moment into registration, software activation, satisfaction and repeat purchase.

## Initial Assessment

**Check for marketing context first:**
Before asking questions, read whichever context files exist: `.claude/brand-guidelines.md` (brand, voice, claim rules), `.claude/product-marketing-context.md` (portfolio index, then the relevant `.claude/product-context/[family].md`) and `.claude/marketing-stack.md` (tools, data and owners). Use them, and only ask for information they don't cover or that's specific to this task.

Then understand:

1. **Product and platforms:** which product, which platforms it connects to (PC, console, mobile), and what the companion software adds
2. **Value moment:** what does a new owner need to do to get the full value (pair, update firmware, choose a preset, set up a feature)?
3. **Current journey:** what happens from unboxing to first use, and where do owners drop off or contact support?
4. **Channel mix:** what share of buyers come from retail versus DTC? Retail buyers are anonymous until they register.

---

## Why This Matters

- **Most owners are invisible.** Retail buyers aren't in your CRM. The box and the companion app are often your only direct touchpoints.
- **The first week sets satisfaction.** Setup friction drives returns, bad reviews, support costs and low NPS.
- **Software is the differentiator.** Owners who never install or activate the companion software never see what sets the product apart.
- **It's where the next purchase starts.** Registered, activated owners are the audience for accessories, upgrades and the next generation.

---

## Core Principles

1. **Time to value beats completeness.** Get the device working first. Save advanced features for later sessions.
2. **One clear next step at each moment.** The box, the QR page, the app and the first email each ask for one action.
3. **Meet owners where they are.** Retail and DTC buyers, PC and console players, and first-time and returning owners need different paths.
4. **Give before you ask.** Registration and account creation should unlock something real: warranty, firmware, presets, support, offers.
5. **Measure every handoff.** Box → QR scan → page → app install → pairing → feature use → registration.

---

## Defining Activation

Pick the action that best predicts satisfaction and retention for this product, for example:

| Product type | Activation |
|---|---|
| Wireless headset | Paired, firmware updated, EQ or audio profile set in the companion app |
| Keyboard / mouse | Detected in the companion app, settings or presets saved |
| Microphone | Configured in the companion app, used in a call or stream |
| Controller | Paired to the target platform, mapping or profile saved |

Track:
- **Registration rate** (owners who register out of units sold, by channel)
- **App activation rate** (owners who install and connect the device)
- **Feature activation** (owners who use the differentiating feature)
- **Time to activation** from purchase or delivery
- **Early support contacts and returns** per 100 units

---

## The First-Device Journey

### 1. Before delivery (DTC buyers)
- Order confirmation sets expectations: what's in the box, what to download, compatibility notes
- Shipping emails prepare setup: "get the app ready before it arrives"

### 2. Unboxing
- **One QR code, one promise** (for example, "Set up in 2 minutes," "Unlock your presets"). Avoid several codes competing for attention.
- Quick-start card: the 3 steps to first use, with platform-specific paths
- Make warranty and registration benefits visible

### 3. QR landing page
- Detect the device and platform where possible; otherwise ask one question ("What are you connecting to?")
- One primary action: download the app or start the platform-specific guide
- Registration offered with a clear benefit, not as a gate to basic setup
- Fast on mobile, localized, no navigation clutter

### 4. First connection in the companion app
- Detect the new device and welcome it by name
- Offer the firmware update with a clear reason and time estimate
- Get to one "wow" setting fast (a recommended preset or audio profile)
- Defer account creation until it unlocks something

### 5. First week
- Educate one feature at a time (email, in-app, push), triggered by what the owner has and hasn't done
- Proactively solve the top 3 support issues for this product
- Ask for a rating or review once the owner has had a good experience, following each retailer's rules

### 6. Ongoing
- Accessory and upgrade offers relevant to the device
- New features and firmware announcements
- Satisfaction or NPS survey at a fixed point (for example, day 30)

---

## Handling Stalled Owners

| Stall point | Signal | Recovery |
|---|---|---|
| Never scanned or registered | No registration after delivery (DTC) | Email: setup guide plus the benefit of registering |
| Installed app, no device connected | App account with no device | In-app troubleshooting; platform-specific help |
| Connected, never used key feature | Device active, feature unused | One-feature tutorial with a quick win |
| Support contact in week 1 | Ticket created | Fix the root cause in the guide, app or box |

---

## Measurement

Build the funnel by channel (DTC vs. retail) and platform:

```
Units sold → QR scans → app installs → device connected → firmware updated
           → key feature used → registered → day-30 active → review / NPS
```

Pair it with early support contacts per 100 units, return rate and reasons, review sentiment mentioning setup, and attach purchases within 90 days.

---

## Output Format

### First-device experience audit
For each journey stage: current state, friction (with evidence), impact (high/medium/low), recommendation, owner.

### Journey design
Stage-by-stage plan with the single goal of each touchpoint, content and copy, triggers and timing, success metric and fallback paths.

### Test plan
Hypotheses, metrics and priority. See `references/experiments.md`.

---

## Task-Specific Questions

1. Which product and platforms, and what does the companion software add?
2. What's in the box today (QR codes, cards, inserts)?
3. What share of buyers are retail vs. DTC, and how do retail buyers identify themselves?
4. What are the top support contacts and return reasons in the first 30 days?
5. What data do you have: QR scans, app installs, device connections, registrations?
6. Who owns each touchpoint (packaging, app, email, support)?

---

## Related Skills

- **email-sequence**: post-purchase and first-week email flows
- **page-cro**: QR landing pages and support pages
- **launch-strategy**: first-device readiness as part of a launch
- **analytics-tracking**: instrumenting the first-device funnel
- **ab-test-setup**: testing onboarding changes
