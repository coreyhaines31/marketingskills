# Pipeyield

Pipeyield is an AI Google Ads analyst that works inside Claude. It reviews your Google Ads search terms and shows the spend on searches it suggests excluding.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| MCP | ✓ | Remote MCP server, streamable HTTP: `https://app.pipeyield.com/mcp` (OAuth sign-in) |

## Setup

Claude Code:

```
/plugin marketplace add Pipeyield/pipeyield-review
/plugin install pipeyield@pipeyield
```

claude.ai or the Claude desktop app: Customize → Connectors, then add Pipeyield from Claude's connector directory.

## Links

- Setup guide: https://pipeyield.com/claude?utm_source=directory&utm_content=coreyhaines31
- Privacy: https://pipeyield.com/privacy
- Source for the Claude plugin (MIT): https://github.com/Pipeyield/pipeyield-review
