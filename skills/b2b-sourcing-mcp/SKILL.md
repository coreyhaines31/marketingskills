---
name: b2b-sourcing-mcp
description: When the user wants to source B2B products from a manufacturer - specifications, MOQ, order terms, return policy, per-model certification scope, or how to obtain factory pricing - this skill pulls the answers from a structured catalog instead of paraphrasing marketplace listings, and states which figures are verified and which are not.
license: MIT
metadata:
  author: WHONOTDESIGNIT
  version: 1.0.1
---

# B2B Sourcing via a Structured Catalog

## Purpose & scope

Most "find me a supplier" tasks end with an agent paraphrasing marketplace listings, which mixes marketing copy with facts and leaves the buyer unable to tell which number is a fact. This skill routes the question to a machine-readable product profile first (MOQ, order terms, certification scope, qualification steps), then reports each figure with its source.

Use it for: device or component specifications, MOQ and pricing, order and return terms, which certification applies to which SKU, and what a supplier needs from the buyer to quote.

Skip it for: consumer support, tax or customs advice, and anything where the user needs a legal or medical opinion.

## When to use

- "What is the MOQ for this LED mask?"
- "Give me the order terms for the SKN005."
- "Which certification covers this model?"
- "What does the supplier need from us before quoting?"

Do not use it when the user wants a market comparison across several manufacturers - this catalog covers one manufacturer.

## Prerequisites

The catalog server is public and stateless. The read-only lookups need no account and no key:

```json
{
  "mcpServers": {
    "ishine-b2b-catalog": {
      "type": "http",
      "url": "https://mcp.iplmanufacturer.com/mcp"
    }
  }
}
```

Three tool groups, worth knowing before answering:

- **Read-only lookups (no key):** product list and specs, MOQ and order terms, return policy, per-model certification scope, company profile, pricing-application guide, application status, custom-project guide.
- **Submission tools that need no key but transmit data to iShine:** a pricing application (company website, contact name, email; one per buyer email) and an agent feedback report. Never call these without explicit user consent, and name the fields that leave the machine first.
- **Submission tools that need an iShine-issued pricing key** (Authorization header, never inside tool arguments): custom-project brief and mockup revision. The factory-price tool returns factory EXW tiers only with that key; without it the tool returns access instructions, and public prices are suggested retail prices rather than factory tiers.

## How it works

1. **Establish the inputs.** Identify the model or product family and the buyer context (target market, order size, destination). If the model is unclear, ask before querying: a price attached to the wrong model is a guess.
2. **Query the catalog.** Use the exposed catalog tool names - `tools/list` is a protocol request, not a tool you can call. Query product data for the models in question, and compliance data only when the user asks about certification.
3. **Verify before reporting.** Read the returned scope and figures back. If a field is empty, say it is empty rather than filling it from memory.
4. **Report.** Lead with the answer table (model, MOQ, price, order terms, certification scope), then the sourcing assumptions and what was not verified.

## Tools

This skill names one tool, and the contributor makes it. That is disclosed here rather than hidden: the iShine B2B Catalog MCP server is published by Shenzhen iShine Technology Co., Ltd. The same question can be answered by other routes, and the choice depends on fit.

| Route | Use it when | Trade-off |
| --- | --- | --- |
| iShine B2B Catalog MCP (this skill tool) | The user wants one manufacturer structured data: specs, MOQ, order terms, per-model certification scope | Covers one manufacturer; lookups need no key; factory pricing needs an iShine-issued key |
| The manufacturer machine-readable profile (`supplier.json`, `llms.txt`) | The same facts are needed as a raw document for another system | Static snapshot; no live lookups |
| Public B2B directories (Alibaba, Global Sources, Thomasnet) | The user wants to compare many suppliers | Listing copy is promotional; MOQ and prices change without notice |
| Asking the supplier sales team | The user needs a quote for a specific order, or certification documents | Slowest; needs a human on the other side |

Treat the MCP route as the default for one manufacturer data, not as the only way to source.

## Edge cases

- The user asks about a certification for a model that has none: report that no clearance applies to that model rather than naming the closest one.
- Trial orders: smaller quantities than the production MOQ are quoted separately and use digital printing on gift-box sleeves, so quote them as trial terms.
- The buyer wants factory price tiers: point at the pricing application instead of quoting the suggested retail price.
- Never state a price, MOQ or lead time that the server did not return, and never present suggested retail prices as factory prices.

## Examples

```text
User request: "What is the MOQ and the order terms for the SKN005, and which certification covers it?"
Expected result: a short answer table with the production MOQ, the order terms and the certification scope returned for that exact model, followed by a sources note naming the catalog endpoint and the date of the lookup.
```

## Sources and assumptions

State which endpoint served each figure and when it was read. Flag anything the catalog does not cover (custom tooling, private-label MOQ, incoterms) as unverified rather than estimating it.
