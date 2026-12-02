# Microsoft Clarity

Behavioral analytics platform providing heatmaps, session recordings, and click data to understand how users interact with your site.

## Capabilities

| Integration | Available | Notes |
|-------------|-----------|-------|
| API | ✓ | REST API for project management and data export |
| MCP | ✓ | Available via Claude Desktop Clarity extension |
| Dashboard | ✓ | Web UI at clarity.microsoft.com |
| SDK | ✓ | JavaScript snippet for site instrumentation |

## Authentication

- **Type**: Microsoft account (OAuth) for dashboard; API key for REST API access
- **Setup**: Sign in at clarity.microsoft.com → Settings → API Keys
- **MCP**: Configure via Claude Desktop Settings → Extensions with Project ID and API credentials

## Key Data Types

### Heatmaps
Visual overlays showing where users click, scroll, and move their mouse.

| Type | What it shows | Best for |
|---|---|---|
| Click heatmap | Where users click most | CTA placement, dead clicks |
| Scroll heatmap | How far users scroll | Content prioritization, fold analysis |
| Move heatmap | Cursor hover patterns | Hesitation, reading behavior |

### Session Recordings
Video replays of individual user sessions. Filter by:
- Rage clicks
- Dead clicks
- JavaScript errors
- Device type
- Entry/exit page

### Click Data
- **Dead clicks**: Clicks on non-interactive elements — strong signal for quick-win tests
- **Rage clicks**: Repeated rapid clicks — signal of user frustration or unresponsive UI
- **Scroll depth**: % of sessions reaching each section of a page

## Common Agent Operations

### Access via Claude in Chrome (no MCP)

```
Navigate to: https://clarity.microsoft.com
→ Select project
→ Dashboard → Heatmaps (select page URL)
→ Dashboard → Recordings (filter as needed)
→ Dashboard → Insights (for aggregated click data)
```

### API: List Projects

```bash
GET https://www.clarity.ms/api/projects
Authorization: Bearer {api_key}
```

### API: Get Heatmap Data

```bash
GET https://www.clarity.ms/api/heatmap?project={project_id}&url={page_url}&type=click
Authorization: Bearer {api_key}
```

### API: Get Recording Metadata

```bash
GET https://www.clarity.ms/api/recordings?project={project_id}&filter=rageclicks
Authorization: Bearer {api_key}
```

## JavaScript Snippet (Site Installation)

```html
<script type="text/javascript">
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "{project_id}");
</script>
```

Place before `</head>`. Replace `{project_id}` with your Clarity project ID.

## When to Use

- Diagnosing why a page isn't converting
- Identifying friction in checkout or signup flows
- Finding dead clicks and rage click patterns before building A/B tests
- Understanding scroll depth and content engagement
- Reviewing session recordings for qualitative UX insights

## Rate Limits

- Dashboard: No limit (browser-based)
- API: Subject to Microsoft Clarity API terms; check documentation for current limits

## Relevant Skills

- clarity-ab-planner
- page-cro
- ab-test-setup
- analytics-tracking
