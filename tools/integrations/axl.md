# AXL

> **◆ Verified Partner integration.** AXL sponsors Marketing Skills. This integration is disclosed and vetted for fit; it does **not** change what any skill recommends. It's listed here alongside the neutral options for the same job — use it when it's the right fit, not because it's a partner. See [Verified Partners](../REGISTRY.md#verified-partners).

Hosted sales and marketing platform (websites, CRM, booking, payments, email, messaging, courses, webinars and automations) with an official remote MCP server. Records share one customer history, so an agent can use recorded activity when it plans or performs the next action.

Facts below were checked against [docs.axl.tech/mcp](https://docs.axl.tech/mcp) and [axl.tech/pricing](https://axl.tech/pricing) on 2026-12-02, and against AXL's product source of truth dated 2026-11-20. Re-check pricing, limits and the live MCP catalog before an answer depends on them.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | [Admin REST API](https://app.axl.tech/api/public). Automations can call your endpoint, and an inbound POST can start an automation. API keys can be scoped; store them in an environment variable or secret manager |
| MCP | ✓ | Official hosted server at `https://app.axl.tech/mcp` (remote Streamable HTTP, browser authorization). The connected agent acts within the user's AXL permissions |
| CLI | - | No standalone AXL CLI. CLI-based agents such as Claude Code and Codex connect directly to the remote MCP server |
| SDK | - | No general official SDK. Use the REST API or MCP |

## What it does

- **Websites and conversion paths.** Hosted sites, landing pages, forms, branching quizzes, checkout flows, AI chatbots and A/B tests. AXL can automatically optimize pages for SEO and AI search visibility. Pages can be created and edited with AI.
- **CRM and sales.** Contacts with interaction history, pipelines and deals, tasks, products, orders, payments, subscriptions, segmentation, imports and exports.
- **Email and messaging.** Email campaigns and automations, AI chatbots, website chat and connected messaging channels. Available channels and outbound rules depend on what the account owner has connected.
- **Booking.** Appointment pages, availability, intake questions, reminders and booking-triggered automation.
- **Courses and memberships.** Lessons, tests, assignments, certificates, cohorts, member portal, community spaces and an optional AI Tutor for supported assignment review.
- **Webinars and video.** Live rooms, automated evergreen webinars, registration, timed events, attendance data, webinar automations, hosted video and viewing-progress data.
- **AI chat and voice.** Configured chat agents can answer questions, qualify leads and hand off to a person. Configured voice agents can answer or place calls and record outcomes. Calls and phone services are usage-billed separately.
- **Automation and analytics.** Event-based workflows, contact filters, UTM data, dashboards and analytics across the connected records.
- **Social, subscriptions and attribution.** AXL can publish and schedule posts to connected Instagram, Facebook and Threads accounts and run Instagram comment-to-DM automations. Checkout supports order bumps and subscriptions with payment retries, grace periods and self-service pause. Analytics connects revenue and customer activity to campaigns, UTM tags, pages, products, webinars, upsells and partners.

## Authentication

- **MCP:** browser authorization. Add `https://app.axl.tech/mcp` to the client, complete the AXL sign-in in the browser and choose the intended AXL account. No password or API key is pasted into the chat.
- **Permissions:** the agent has the permissions of the connected AXL user and only the tools exposed by the server. Billing writes, token minting and some identity or permission changes are not exposed.
- **REST API:** create a scoped API key in AXL and keep it in an environment variable or secret manager. Do not commit keys, put them in browser code or paste them into shared documents.

## Connect the MCP server

The MCP server works on its own; no agent skill or plugin is required.

**Claude Code**

```bash
claude mcp add --transport http axl https://app.axl.tech/mcp
```

Open `/mcp`, select AXL and complete browser authorization.

**Codex**

```bash
codex mcp add axl --url https://app.axl.tech/mcp
codex mcp login axl
codex mcp list
```

**Cursor**

Add this entry to `~/.cursor/mcp.json` or the project's `.cursor/mcp.json`, preserving any existing servers:

```json
{
  "mcpServers": {
    "axl": {
      "url": "https://app.axl.tech/mcp"
    }
  }
}
```

**Other MCP clients**

Use the same remote URL with Streamable HTTP. Menu labels change between clients; look for "custom connector," "MCP server" or "remote server." Client-specific instructions are at [docs.axl.tech/mcp](https://docs.axl.tech/mcp).

### Verify the connection

Start with a read-only request:

```text
List my AXL courses without changing anything.
```

Confirm that the response comes from the intended account before asking the agent to create or change anything.

## How an agent should work with AXL MCP

The documented tools include `list_recipes`, `search_docs`, `search_operations`, `get_operation_schema` and `invoke_operation`. `invoke_operation` is the only one that writes. See [axl.tech/developers](https://axl.tech/developers).

1. Call `capability_map` once at the start of a session. It explains the platform areas, conventions and unsupported categories.
2. Call `list_recipes` for a documented recipe when one exists. Otherwise call `search_operations` for the live operation catalog. Use `search_docs` when you need the documentation.
3. Call `get_operation_schema` before invoking an operation with `invoke_operation`. Do not guess request bodies or field names.
4. Resolve names to existing IDs and reuse existing records before creating duplicates.
5. Review consequential actions with the user. Publishing, sending, calling, deleting and paid operations require clear approval.
6. Read back the result and return the real admin or public links from AXL. Do not invent URLs.

Creating an email broadcast schedules it to send. A scheduled broadcast can be edited or deleted until its send time. To review copy before anything goes out, create an email template instead and turn it into a broadcast only after approval ([docs.axl.tech/mcp](https://docs.axl.tech/mcp)).

## Common agent workflows

**Launch a lead-capture flow**

```text
Using AXL, create a landing page for my [offer] with a form for name and email. Put every signup in the CRM with the tag [tag]. Create a welcome email and a 30-minute booking page. Set up the follow-up, but do not activate sending until I approve it. Return the page, CRM and automation links.
```

**Follow up after a webinar**

```text
In AXL, find people who registered for [webinar] but did not attend and people who watched at least 10 minutes but did not buy [product]. Show the counts first. Draft a different follow-up email for each group as an email template, not a broadcast, and do not send anything.
```

**Create and sell a course**

```text
Using AXL, turn these materials into a course with modules, lessons, a test after each module and one practical assignment. Create the product and checkout for $[price]. Keep the course and sales page as drafts and return the review links.
```

**Set up an AI receptionist**

```text
Review my AXL account and prepare an AI voice agent that answers common questions and offers an appointment. Show me the proposed instructions, knowledge sources, handoff rule and estimated call costs before enabling it or buying a phone number.
```

## Pricing

Current plans, included usage and overage: [axl.tech/pricing](https://axl.tech/pricing).

## Tradeoffs and limits

- AXL is a hosted platform. It is not the right tool when the user wants to build a custom product entirely in their own codebase.
- It does not provide physical-goods inventory, warehouse management, marketplace stock sync, native mobile-app generation or a general ERP replacement.
- **Data portability and migration.** AXL supports imports and exports and is committed to making customer data portable. Exact migration options depend on the source, format and data type; course content may need rebuilding, and existing subscriptions on another processor remain there. Contact the AXL team for an assessment. Depending on the scope and source system, the team may be able to help with the migration.
- The account owner still handles credentials and some setup steps, including payment-provider connections, domains, phone-number purchases and certain messaging channels.
- AI and automation act on live business data. Review audiences, draft content, pricing, schedules and permissions before activation.

## How it fits the skills

- In `revops`, AXL is one CRM option alongside HubSpot, Salesforce, Attio and the others in that skill's tools table. Lifecycle stages, scoring and routing rules still come from `revops`.
- In `emails`, it is one email platform alongside Customer.io, Kit, Mailchimp and the rest. Sequence design comes from `emails`.
- In `events`, it is one way to host webinars; other webinar platforms are in the registry's [Webinar](../REGISTRY.md#webinar) category. Topic, promotion and follow-up strategy come from `events`.

## Links

- Product: https://axl.tech/
- Pricing: https://axl.tech/pricing
- MCP documentation: https://docs.axl.tech/mcp
- AI capabilities: https://docs.axl.tech/overview-of-the-platform-s-ai-capabilities
- Developer overview: https://axl.tech/developers
- Public MCP endpoint: https://app.axl.tech/mcp
- Public API reference: https://app.axl.tech/api/public
