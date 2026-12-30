# The Competitor Map From Your Own History

A research tool tells you who your competitors are in the abstract. Your own wins and losses tell you who you are actually compared against, at what deal size, and to which weakness. That version is smaller, more accurate, and it comes with evidence.

## Step 1: Count what the CRM already knows

Pull every won and every lost deal that names a competitor. Build one row per deal: competitor, outcome, amount band, segment, date, and the reason text.

Then produce three numbers per competitor:

| Number | What it means | What it is used for |
|---|---|---|
| **Deals won against** | You beat them, and usually why | The proof point and the objection to lead with |
| **Deals lost to** | They beat you, and usually where | The segment to avoid, and the weakness to watch |
| **Share of all competitive deals** | Whether they are a real rival or a rare mention | Which competitors deserve a page and which do not |

Rank by total competitive deals. Most companies find that two or three competitors account for most of the contested deals and a long tail accounts for the rest, which changes what the map is for: it is a targeting tool for the top few, not a list to research exhaustively.

## Step 2: Recover the ones nobody wrote down

The competitor field is empty on most deals, including most competitive ones. Recover them in this order:

1. Loss notes, in the seller's own words.
2. The last three emails in the thread, where the buyer names what they are comparing.
3. Call recordings or transcripts, if the CRM stores them, searched for the competitor's name.
4. The win reason on won deals, which often names who you beat even when the field is blank.

Do not fill a gap with what you assume the buyer considered. A competitor you believe you lose to and one you actually lose to are different maps.

## Step 3: Extend it to every customer you have ever had

This is the move SaaStr described as their best outbound play of the year: give the agent the full customer history and ask for the top three or four competitors of every customer they have ever had. The point is not to learn about your customers. It is to generate the universe of companies that face the same choice they faced.

For each historical customer, feed the model only what is public or already in the CRM:

```
Customer: {name}
Industry: {industry}
Size: {employees or revenue band}
What they bought: {product or service}
Problem it solved: {one line}
Region: {region}
Stack, if known: {public tools or integrations}

Name the 3 to 4 companies this customer most plausibly compared you
against before buying, plus 3 to 4 companies that look like this customer
and would face the same problem. For each, give the company name, the
website domain, the industry, the approximate size, and one line on why
it appears. Do not include the customer itself, any company already in
the list below, or any company you are not confident exists.

Already known: {list of customers, open opportunities, do-not-contact}
```

Run it per customer, not in one batch, so a bad answer is traceable to the customer that produced it.

**The second output is the useful one.** The competitors of your customers are the accounts you should be selling to, because they are the alternatives those customers weighed. That is a lookalike list derived from revenue rather than from a data vendor's model of your ICP.

## Step 4: Validate before anything reaches a list

Five gates. A row that fails any of them is cut, not flagged.

1. **Exists.** The domain resolves, the company is real, the site is current. Model output invents plausible companies, and a plausible invented company is worse than no row.
2. **Same category and size band.** Not a giant, not a two-person shop, not an adjacent category with a similar name.
3. **Not already known.** Remove customers, open opportunities, the do-not-contact list, competitors' own staff, and your own company.
4. **Something to say.** For each account, one visible fact you could open with: a job post, a page, a public mention of the competitor. If there is nothing visible, the row is a stranger with a guess attached.
5. **Hand-check a sample.** Ten rows read properly beats a thousand read by a script. Check that the category, the size, and the competitor relationship are each defensible.

Report the validation rate. If half the generated rows fail, say so; that number tells the user how much of the map to trust.

## Step 5: Use it

**For targeting.** Rank the generated accounts by how many of your customers named that competitor, and how recently. An account that resembles five recent customers is a better first email than one that resembles a customer from 2021.

**For the angle.** The competitor map tells you what the buyer is likely weighing: price against a cheaper rival, depth against a bigger one, speed against an incumbent. Open on the comparison the record shows, not the one you would like to have.

**For the losses.** A closed-lost to a competitor becomes re-approachable when you can name something that changed on your side or theirs since. The map gives you the change to look for, per competitor: a price move, a packaging change, an outage, a roadmap cut, an acquisition.

**For the pages.** The same map tells you which comparison pages are worth building, because it shows which comparisons buyers actually make. That work belongs to the **competitor-profiling** and **ai-seo** skills; this map supplies the input.

## Failure modes

- **Name collisions.** A model asked about "Tally" can answer about a form builder. Add the category to every prompt and check the domain, not the name.
- **Category drift.** Model output tends to drift upmarket. Check the size band against your actual customer base, not against your aspiration.
- **Confirmation.** Asking "who are our competitors" produces the competitors you already talk about. Asking per customer produces the ones the deals actually mention.
- **Treating the map as a list.** The map is an input to targeting. The list still has to pass verification and the one-line test.
- **Reusing it for a year.** Competitive sets move. Re-run the count from the CRM each quarter and note the date of the map in anything you publish.
