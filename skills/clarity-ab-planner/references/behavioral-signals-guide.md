# Behavioral Signals Interpretation Guide

Reference for interpreting Microsoft Clarity data by signal type and business model.

---

## Signal Interpretation by Type

### Dead Clicks
Clicks on elements with no interactive action. Almost always a quick-win test opportunity because the user intent is unmistakable.

| What you see | Likely cause | Test idea |
|---|---|---|
| Dead clicks on product image | Users expect it to zoom or link to PDP | Make image interactive; add zoom |
| Dead clicks on text/heading | Users expect it to be a link | Add link, or redesign so it doesn't look clickable |
| Dead clicks on "disabled" UI | Feature gate confusion | Clarify what unlocks it; add tooltip |
| Dead clicks near CTA | Mis-tap / proximity issue on mobile | Increase CTA hit area; add spacing |

### Rage Clicks
Repeated rapid clicks indicating frustration. High confidence signal — users are trying and failing.

| What you see | Likely cause | Test idea |
|---|---|---|
| Rage clicks on CTA button | Slow load / no feedback / perceived unresponsiveness | Add loading state; improve button feedback |
| Rage clicks on form field | Validation error unclear | Add inline error messages; improve field affordance |
| Rage clicks on promo/coupon field | Code not working, no feedback | Add real-time validation and error state |
| Rage clicks on nav item | Page not loading, or wrong destination | Fix link; improve page load speed |

**Note:** Rage clicks on functional buttons often indicate performance issues (slow load), not design problems. Check page speed before assuming a design fix is needed.

### Scroll Depth Drop-Off

| Where drop-off occurs | Likely cause | Test idea |
|---|---|---|
| Above the fold (< 20%) | Headline/hero isn't compelling; wrong audience match | Test headline, hero copy, or traffic targeting |
| 30–50% (mid-page) | Value prop unclear; content not relevant to user goal | Test section reorder; add benefit summary |
| Just before CTA | Objection not addressed before ask | Add FAQ, guarantee, or social proof above CTA |
| Mobile-specific drop-off | Layout too long or dense on small screen | Test mobile-specific layout; sticky CTA |

### Session Recordings — Patterns to Note

| Behavior | Interpretation | Test idea |
|---|---|---|
| Users scroll back up repeatedly | Content is unclear; they're re-reading | Simplify or restructure that section |
| Long hover on a section before leaving | Hesitation / confusion / interest but not convinced | Add supporting copy, social proof, or clarification |
| Users start form then abandon mid-way | Form is too long or has an unexpected field | Reduce fields; add progress indicator |
| Users scroll past CTA without clicking | CTA not compelling or visible enough | Test button copy, color, or placement |
| Mobile users tap precisely on wrong area | Touch target too small | Increase hit area; add padding |

---

## Signal Interpretation by Business Type

### DTC Hardware / Physical Goods
(e.g., gaming peripherals, consumer electronics, sporting goods)

- **Rage click on "Add to Cart"**: Often a stock/variant selection issue, not button design. Check if a variant (color, size) needs to be selected first.
- **Dead click on product image**: Users expect to zoom or see 360° view. High-confidence quick win.
- **Scroll drop-off on PDP**: Usually a spec vs. lifestyle imagery balance issue. Users want to see the product in use, not just specs.
- **Session recordings showing repeated returns to spec table**: Users are comparing — consider adding a comparison tool or "vs. competitor" section.
- **Low CTA click on pricing page for bundled hardware**: Price anchoring and bundle value clarity are usually the issue, not CTA design.

### SaaS / Software Subscription
- **Rage click on "Start Free Trial"**: Usually perceived unresponsiveness or a loading/auth issue. Check for JS errors.
- **Scroll drop-off at pricing table**: Plan confusion / "which plan is right for me?" anxiety. Add a recommendation or decision guide.
- **Dead clicks on feature names**: Users expect clickable tooltips or "learn more" links. Add them.
- **Session recordings: users reading pricing table multiple times**: Add a comparison checklist or "What's included" expandable.

### Lead Gen / B2B
- **Rage clicks on form submit**: Form validation error not surfaced clearly. Add inline validation.
- **High scroll on long-form landing page, low conversion**: Social proof or objection handling is missing at key decision points.
- **Dead clicks on company logos / case study thumbnails**: Users expect these to link to full stories. Add links.

### Hybrid (Software + Hardware)
- Always establish which conversion path is being optimized before interpreting signals. A rage click on a "Download" button vs. a "Buy Now" button implies different problems and different fixes.
- Look for device split in session recordings — hardware buyers skew desktop/research mode; software users skew mobile/quick-decision.

---

## Prioritization Quick Reference

| Signal | Confidence | Typical Effort | Priority |
|---|---|---|---|
| Dead click on clickable-looking element | Very High | Low | Do it now |
| Rage click (functional element, slow feedback) | High | Low–Medium | High |
| Scroll drop-off at a specific section | Medium | Medium | Test it |
| Hover hesitation on copy/section | Medium | Medium | Test it |
| Early exit without interaction | Low | High | Investigate first |
