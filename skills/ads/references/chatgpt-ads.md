# ChatGPT Ads

**Checked December 6, 2026.** Ads Manager is in beta and account/market access varies. Recheck the linked official sources and the actual account before recommending a control or format. Record unavailable evidence as MISSING; do not invent benchmarks.

## When It Fits

Consider a bounded test when buyers research, compare, or choose products/services in a conversation and your offer meets a concrete need. Start with a useful landing page and a measurable qualified outcome. Avoid treating a new placement as a reason to expand spend before tracking and the offer work.

Ads are separate from organic recommendations: paying for an ad does not influence ChatGPT's answers. [OpenAI's format and delivery overview](https://help.openai.com/en/articles/20001207-ads-in-chatgpt-the-basics) describes ads below responses and excludes Plus, Pro, Business-plan users and identified under-18 accounts from ad delivery. Do not assume all ChatGPT users are reachable.

## Targeting and Formats

- **Delivery controls:** verify the account's supported countries/locations, platform selections and any audience controls in [campaign setup](https://help.openai.com/en/articles/20001210-creating-campaigns-for-chatgpt-ads). Some new self-serve accounts initially have home-country-only eligibility. Selecting more countries does not override that restriction. Use explicit included locations and exclusions; a hint cannot enforce them.
- **Relevance:** ad-group [context hints](https://help.openai.com/en/articles/20001521-writing-context-hints-for-chatgpt-ads) describe real product details, needs and situations. They are not exact-match keywords, guaranteed audience targeting, or placement instructions. Group related use cases and update facts when the offer changes.
- **Standard creative:** single-image and multi-image formats share one headline, description and landing page. Current limits are 50 headline characters and 100 description characters. Multi-image carousels use 4–6 square images. Product-feed ads are a separate catalog-driven format. Check the [current format guide](https://help.openai.com/en/articles/20001207-ads-in-chatgpt-the-basics) before building assets.
- **Sponsored Business Agents:** eligible advertisers can attach a published agent to a Conversion optimization campaign with agent chats enabled. Customers can chat or visit the site; publishing the agent alone does not start ad delivery. Access is rolling out. Follow the [Agent builder guide](https://help.openai.com/en/articles/20001651-setting-up-a-sponsored-business-agent-in-ads-manager), test product facts, availability, policies and unsupported questions, and keep private data out of the business info/guidelines.

## First Test

1. Confirm the correct business/account, role, market access, billing readiness, approved budget cap and stop condition. Review the complete setup before activation; first-campaign onboarding can make ads eligible to run after review, so do not publish merely to reveal scheduling controls.
2. Pick one genuine use case, one destination and a few creative variants. Keep geography, offer and conversion definition stable while testing the message. Use **ad-creative** for the copy.
3. Define a business outcome such as a qualified lead or completed purchase. Verify the available campaign objective and supported optimization event before creating the campaign. Route Pixel/CAPI setup to **conversion-tracking** and preserve real `oppref` click references through redirects where available; never fabricate identifiers or conversions.
4. Track tagged visits, backend/CRM outcomes and platform-attributed results separately. Use the same event ID for browser/server copies of one action when both are sent. Follow consent and supported data requirements in [Conversion Measurement](https://help.openai.com/en/articles/20001409-conversion-measurement).
5. Compare completed observation windows against the approved CPA/payback target. Keep delivery, clicks, qualified outcomes and revenue distinct. Stop or investigate at the agreed condition; do not scale from CTR or an agent-chat count alone.

## Reporting and Current Limits

[Ads Manager reporting](https://help.openai.com/en/articles/20001214-measure-results) includes delivery/spend metrics and attributed conversions when configured. Order Created Sales/ROAS use attributed `order_created` events; other events do not contribute to those columns. Check the selected columns and exports before declaring a metric unavailable.

- Impressions/clicks typically refresh around 15 minutes, spend around 7–8 hours, and attributed conversions may take 24–48 hours. These are estimates; use the account's reporting cutoff and allow for revisions.
- Conversions default to the credited ad interaction's date. Match date basis, time zone, conversion event, and click/view windows before comparing with the CRM. Current reporting supports 7/14/30-day click windows and 0/1-day view windows. These reporting choices do not change bidding or optimization.
- A received event is not proof of attribution or incremental sales. Platform totals can differ from your backend and may include modeled conversions where available; use **attribution** for reconciliation, never sum competing platform claims.

If using the [Ads Manager plugin](https://help.openai.com/en/articles/20001558-use-the-chatgpt-ads-manager-plugin), distinguish its access from the full UI: it does not receive conversion values and cannot report revenue/ROAS. Recent raw-event diagnostics cover only the latest 50 events in the previous 15 minutes. Billing/identity workflows remain in Ads Manager, and business-agent ad creation is unsupported by the plugin. Recurring reviews are read-only. Treat any supported follow-up write as a separate proposal: confirm the exact account, proposed change, spend and public assets before acting.
