# Lead Routing Rules

Decision trees, platform-specific configurations, territory routing, ABM routing, and speed-to-lead benchmarks.

## Routing Decision Tree

Use this template to map your routing logic:

```
New Lead Arrives
│
├─ Is this a named/target account?
│  ├─ YES → Route to assigned account owner
│  └─ NO ↓
│
├─ Is ACV likely > $50K? (based on company size + industry)
│  ├─ YES → Route to enterprise AE team
│  └─ NO ↓
│
├─ Is this a PLG signup with team usage?
│  ├─ YES → Route to PLG sales specialist
│  └─ NO ↓
│
├─ Does lead match a territory?
│  ├─ YES → Route to territory owner
│  └─ NO ↓
│
└─ Default: Round-robin across available reps
   └─ If no rep available: Assign to team queue with 1-hour SLA
```

Customize this tree for your business. The key principle: **route to the most specific match first, fall back to general.**

---

## Round-Robin Configuration

### Basic Round-Robin Rules

1. Distribute leads evenly across eligible reps
2. Skip reps who are on PTO, at capacity, or have a full pipeline
3. Weight by quota attainment (reps below quota get slight priority)
4. Reset distribution count weekly or monthly
5. Log every assignment for auditing

### HubSpot Round-Robin Setup

**Using HubSpot's rotation tool:**
- Navigate to Automation → Workflows
- Trigger: Contact property "Lifecycle Stage" equals "MQL"
- Action: Rotate contact owner among selected users
- Contact workflows split records equally between the selected users or team
- Create a follow-up task with the SLA deadline after assignment

**Limits to plan for** ([HubSpot documentation](https://knowledge.hubspot.com/workflows/assign-and-rotate-record-owners-using-workflows)):
- Load balanced, round robin, and random options, and "Assign to available users only," are for lead, deal, and ticket workflows. If everyone in the pool is Away, the record gets no owner, so add an alert for unowned records.
- Adding or removing an owner resets the assignment counts. New records are then split evenly, whatever each rep received before.
- The documentation describes no rep weights. For ramping reps, use custom code or a routing tool and check the result with [lead-response.md](lead-response.md#check-that-distribution-is-fair).
- A counter stored in a contact property can't run a rotation. Each contact has its own copy, so every new contact starts at the same value and goes to the same rep.

### Salesforce Round-Robin Setup

**Using Lead Assignment Rules:**
1. Setup → Feature Settings → Marketing → Lead Assignment Rules
2. Create rule entries in priority order (most specific first). Salesforce [stops at the first match](https://help.salesforce.com/s/articleView?id=service.creating_assignment_rules.htm&type=5)
3. End with an entry that has no criteria and assigns to a watched queue. Otherwise unmatched leads go to the default owner
4. For round-robin: Route on a [formula field](https://help.salesforce.com/s/articleView?id=platform.useful_advanced_formulas_lead_mgmt.htm&type=5) that takes `MOD` of an auto-number by the number of queues. The number counts every lead, so if other rules take some leads first, check that the rest still split evenly

**Using Flow for advanced routing:**
1. Create a Record-Triggered Flow on Lead creation
2. Get Records: Query a custom "Rep Queue" object for next available rep
3. Decision element: Check rep availability, capacity, territory
4. Update Records: Assign lead owner
5. Create Task: Follow-up task with SLA
6. Update "Rep Queue" to track last assignment

---

## Territory Routing

### By Geography

| Territory | Regions | Assigned Team |
|-----------|---------|---------------|
| West | CA, WA, OR, NV, AZ, UT, CO, HI | Team West |
| Central | TX, IL, MN, MO, OH, MI, WI, IN | Team Central |
| East | NY, MA, PA, NJ, CT, VA, FL, GA | Team East |
| International | All non-US | International team |

### By Company Size

| Segment | Company Size | Team |
|---------|-------------|------|
| SMB | 1-50 employees | Inside sales |
| Mid-market | 51-500 employees | Mid-market AEs |
| Enterprise | 501-5000 employees | Enterprise AEs |
| Strategic | 5000+ employees | Strategic account team |

### By Industry

| Vertical | Industries | Specialist |
|----------|-----------|------------|
| Tech | SaaS, IT services, hardware | Tech vertical rep |
| Financial | Banking, insurance, fintech | Financial vertical rep |
| Healthcare | Hospitals, pharma, healthtech | Healthcare vertical rep |
| General | All others | General pool (round-robin) |

### Hybrid Territory Model

Combine multiple dimensions for precision:

```
Lead arrives
├─ Company size > 1000?
│  ├─ YES → Enterprise team
│  │  └─ Sub-route by geography
│  └─ NO ↓
├─ Industry = Healthcare or Financial?
│  ├─ YES → Vertical specialist
│  └─ NO ↓
└─ Round-robin across general pool
   └─ Weighted by geography preference
```

---

## Named Account / ABM Routing

### Setup

1. **Define target account list** (typically 50-500 accounts)
2. **Assign account owners** in CRM (1 rep per account)
3. **Match logic:** Any lead from a target account domain routes to account owner
4. **Matching rules:**
   - Email domain match (primary)
   - Company name fuzzy match (secondary, requires manual review)
   - IP-to-company resolution (tertiary, for anonymous visitors)

### ABM Routing Rules

| Tier | Account Type | Routing | Response SLA |
|------|-------------|---------|--------------|
| Tier 1 | Top 20 strategic accounts | Named owner, instant alert | 1 hour |
| Tier 2 | Top 100 target accounts | Named owner, standard alert | 4 hours |
| Tier 3 | Target industry / size match | Territory or round-robin | Same business day |

### Multi-Contact Handling

When multiple contacts from the same account engage:
- Route all contacts to the **same account owner**
- Notify the owner of new contacts entering
- Track account-level engagement score (sum of all contacts)
- Trigger "buying committee" alert when 3+ contacts from one account engage

---

## Speed-to-Lead Data

### Response Time Impact on Conversion

| Comparison | Finding | Source |
|------------|---------|--------|
| First attempt within 1 hour vs. an hour later | Nearly 7x as likely to qualify | [HBR, 2011](https://hbr.org/2011/03/the-short-life-of-online-sales-leads) |
| First attempt within 1 hour vs. 24+ hours | More than 60x as likely to qualify | HBR, 2011 |
| Call at 5 minutes vs. 10 minutes | 4x higher odds of qualifying | [InsideSales.com/MIT, 2007](https://www.mortech.com/hs-fs/hub/25649/file-13535879-pdf/docs/mit_study.pdf) |
| Call at 5 minutes vs. 30 minutes | 21x higher odds of qualifying | InsideSales.com/MIT, 2007 |

Both are old, observational studies of web leads, and neither reports closed deals. Use them to argue for speed, not to forecast a lift. For their limits, and for measuring the effect on your own leads, see [lead-response.md](lead-response.md).

### Implementing Speed-to-Lead

1. **Instant notification** — Push notification + email to rep on MQL creation
2. **Auto-task with timer** — Create task with a countdown to the SLA for that lead's tier (the times below fit a 5-minute SLA)
3. **Escalation chain:**
   - 5 min: Original rep alerted
   - 15 min: Backup rep alerted
   - 30 min: Manager alerted
   - 1 hour: Lead reassigned to next available rep, if the team has agreed a reassignment rule
4. **Measure and report** — Track actual response times weekly; recognize fast responders

### Speed-to-Lead Automation

**Trigger:** New MQL created
**Actions:**
1. Assign to rep via routing rules (instant)
2. Send push notification + email to rep
3. Create task: "Contact [Lead Name] within [SLA for this tier]"
4. Start SLA timer
5. If no activity logged in 15 min → alert backup rep
6. If no activity in 30 min → alert manager
7. If no activity in 60 min → reassign via round-robin under an agreed rule; otherwise alert the manager and keep the owner

### Measuring Speed-to-Lead

Track these metrics weekly:
- **% of leads contacted within SLA** (untouched leads past the SLA count as misses)
- **Median time to first contact** (from the moment the lead is workable; an average leaves out leads nobody touched)
- **Leads never contacted** (count, by rep and source)
- **Contact rate by time of day** (identify coverage gaps)
- **Conversion rate by response time, within one intent tier** (a blended rate can just reflect which leads reps call first)
