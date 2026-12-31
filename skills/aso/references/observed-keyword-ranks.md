# Observed keyword ranks

Use this when a competitor comparison or a recommendation depends on where specific apps appear for a search phrase.

## Choose a scope and source

1. Set the store, storefront country, exact phrase, and the apps to compare. When a phrase or country is missing and affects the finding, ask for it. Label phrases inferred from listing text separately from observed positions.
2. Reuse a compatible observation the user provided. If it is missing, use an available provider, a manual observation in the localized storefront, or a public lookup.
3. For a public lookup, check the App Store and ASO category in the [tools registry](https://github.com/coreyhaines31/marketingskills/blob/main/tools/REGISTRY.md). Open the local project or plugin copy when it exists, then read the relevant integration guide. Choose based on the task’s constraints, including which store is supported and whether an account or key is available.
4. Check the given apps against a single ordered result for that market and phrase. Match store IDs or package names. Two apps sharing a search result can still serve different uses. Compare listing evidence for fit separately.

## Fill one unmeasured position

Use the same approved provider or manual storefront entry for one exact listing. Verify the returned app ID, country and exact phrase. When the user has a connected tool that accepts an app URL, country and query, use only those approved public values. Keep the report, planned copy and hidden keyword field local. The report can preserve an independently observed rank alongside provider history if each row names its own source and time.

If the client loads only this skill directory, read the linked upstream registry from step 3 when there is no configured provider. Use a compatible saved result or manual check when available. Ask before connecting a new provider. For a deferred lookup, keep the current position unavailable.

## Record the result in the ASO report

| Observation | Record |
| --- | --- |
| Exact app appears in that result | Observed position |
| App absent from all checked organic rows, with full returned coverage | Outside the observed depth |
| App absent from a truncated or discontinuous response | Not found in the returned rows, with returned and observed counts |
| Source blocked, unavailable, or returned a different scope | Unavailable, with the reason or retry guidance |

Put the ranks in the existing Competitor Comparison table. Add the store, country, exact phrase, provider and source, observation time, and depth below the table. Use separate evidence for search volume, conversion or movement over time.
