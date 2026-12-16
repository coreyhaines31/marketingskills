# How AI Search Works

Which index each AI engine cites from, how citation differs from ranking, Google's official stance compared with other engines, and query fan-out. Read it once before starting AI SEO work.

## Contents
- [The AI Search Landscape](#the-ai-search-landscape)
- [Key Difference from Traditional SEO](#key-difference-from-traditional-seo)
- [Google's Official Stance vs. Multi-Platform Reality](#googles-official-stance-vs-multi-platform-reality)
- [Query Fan-Out (Google AI Search)](#query-fan-out-google-ai-search)

## The AI Search Landscape

| Platform | How It Works | Source Selection | Check you're in |
|----------|-------------|----------------|-----------------|
| **Google AI Overviews** | Summarizes top-ranking pages | Strong correlation with traditional rankings | Google's index (Search Console) |
| **ChatGPT (with search)** | Searches web, cites sources | Draws from wider range, not just top-ranked | A Bing-based index (Bing Webmaster Tools) |
| **Perplexity** | Always cites sources with links | Favors authoritative, recent, well-structured content | Its own index plus Google's |
| **Gemini** | Google's AI assistant | Pulls from Google index + Knowledge Graph | Google's index (Search Console) |
| **Copilot** | Bing-powered AI search | Bing index + authoritative sources | Bing's index (Bing Webmaster Tools) |
| **Claude** | Brave Search (when enabled) | Training data + Brave search results | Brave's index (search at search.brave.com; request a crawl at search.brave.com/submit-url) |

**Check the index first.** An engine can't cite a page its search index doesn't hold, so before any content work, confirm the priority pages appear in the index behind each engine the user cares about. Sites that only ever submitted to Google are often missing from Bing and Brave. For how each platform selects sources and what to optimize per platform, see [references/platform-ranking-factors.md](platform-ranking-factors.md).

## Key Difference from Traditional SEO

Traditional SEO gets you ranked. AI SEO gets you **cited**.

In traditional search, you need to rank on page 1. In AI search, a well-structured page can get cited even if it ranks on page 2 or 3 — AI systems select sources based on content quality, structure, and relevance, not just rank position. Strong organic rankings are still one of the best predictors of AI visibility, so treat structure as a layer on top of SEO, not a replacement.

**Critical stats** (they drift; re-check before quoting to a client, and distrust vendor stats with no source or date):
- AI Overviews appeared on ~48% of the queries BrightEdge tracks (BrightEdge, Feb 2026), and position-one desktop CTR fell ~58% when one was present (Ahrefs, Dec 2025 data). Both are sample-specific, so don't forecast a site's traffic loss from them
- Adding statistics and citations raised visibility by roughly 30–40% in the original GEO study (Aggarwal et al., 2023)

## Google's Official Stance vs. Multi-Platform Reality

This is important to read once before doing anything else.

**Google's position** ([AI features optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)):
> "The best practices for SEO continue to be relevant because our generative AI features on Google Search are rooted in our core Search ranking and quality systems."

Google explicitly says:
- **No special markup or files are required** for AI Overviews or AI Mode
- **Don't chunk content for AI** — write for people, organize with normal headings and paragraphs
- **Don't write separate content for AI** — that risks "scaled content abuse" spam policy
- **Helpful, reliable, people-first content** wins — same E-E-A-T standards as regular Search
- **Measure in Search Console's Generative AI performance reports** — clicks, impressions, and average CTR for Search (AI Overviews and AI Mode) and Discover

**Other AI engines (ChatGPT, Claude, Perplexity, Copilot) behave differently:**
- They actively reward extractable structure — passages, FAQs, comparison tables, definition blocks
- They parse `llms.txt`, structured pricing pages, and machine-readable files when present
- They cite beyond top-ranked pages, including Reddit, Wikipedia, and review sites, in a mix that varies by engine

**What this means for the work:**
- The structural patterns in this skill (40–60 word answer blocks, visible FAQ sections, comparison tables) help **non-Google AI engines** materially. They also don't hurt Google — they're just normal good content organization.
- For Google AI Overviews / AI Mode specifically: optimize for people and core Search, full stop. Strong E-E-A-T, original information, semantic HTML, clean indexability.
- For ChatGPT/Claude/Perplexity: layer on the extractable structure + llms.txt + machine-readable files. When in doubt, write for people and organize for clarity; that satisfies both camps.

## Query Fan-Out (Google AI Search)

Google's AI features don't just answer the one query a user typed — they generate **concurrent, related queries** under the hood and retrieve results for each.

Google's own example: a user asking "how to fix lawns" triggers fan-out queries about herbicides, chemical-free removal, weed prevention, etc. The AI synthesizes across all of them.

**Implications:**
- Single-page-per-keyword targeting is less effective. Cover the **full topical cluster** so you're retrievable for the fan-out variants too.
- Long-tail intent matters less than topical authority — Google's AI systems understand synonyms and semantic equivalence.
- A page that comprehensively answers a parent topic (with sub-questions covered) will be retrieved more often than narrow per-query pages.

**Action**: when planning content, brainstorm the 5–10 related queries the AI is likely to fan out to and make sure your content (or your site as a whole) covers them, with one owning page per fact family (matrix in [references/content-patterns.md](content-patterns.md)).

ChatGPT fans out too — and you can extract its *literal* background queries for your niche via DevTools (method in [references/format-volatility.md](format-volatility.md)). Post-5.6, ChatGPT's fan-outs shifted away from "best/vs/top" modifiers toward `site:` and "official" searches — use the extraction to see where your category's fan-outs stand today.
