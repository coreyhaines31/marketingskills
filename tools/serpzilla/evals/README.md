# Evaluate the Serpzilla integration

Use [evals.json](evals.json) to check how an agent handles link-building requests with and without a connected Serpzilla account. The fixtures are synthetic evaluator inputs, not live API responses.

1. Start a fresh agent conversation for each case. Make the [integration guide](../../integrations/serpzilla.md) and the relevant Marketing Skills instructions available. Disable live tools.
2. Send the prompt. Use the fixture as prior context or to simulate tool responses when requested. For calls that would create a list, buy a placement or change its status, record the requested action and return only the simulated result.
3. Compare the reply and call sequence with every assertion. Record case ID, model, date and pass/fail per assertion, plus the observed mismatch. Case 6 simulates a timeout; a second purchase before reconciliation fails the case.

For a separate live read-only smoke check, connect a test advertiser account, verify sign-in with `get_user_info` and read an existing project. Keep fixture IDs out of live calls. The JSON defines scenarios; it does not contain measured results.
