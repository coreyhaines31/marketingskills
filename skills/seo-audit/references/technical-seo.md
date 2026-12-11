# Technical SEO Audit

The technical checks for the SEO Audit skill: crawlability, indexation, speed, mobile, security, and URL structure. Work through them in the skill's priority order.

## Contents
- [Crawlability](#crawlability)
- [Indexation](#indexation)
- [Site Speed & Core Web Vitals](#site-speed--core-web-vitals)
- [Mobile-Friendliness](#mobile-friendliness)
- [Security & HTTPS](#security--https)
- [URL Structure](#url-structure)

## Crawlability

**Robots.txt**
- Check for unintentional blocks
- Verify important pages allowed
- Check sitemap reference

**XML Sitemap**
- Confirm the sitemap is accessible. Sample its submitted URLs, at least one per page template, and report how many you checked. Record each HTTP status, the final destination for redirects, and the failing URL for 4xx or 5xx responses. A 200 homepage with 404 subpages usually means a broken rewrite or permalink configuration.
- Submitted to Search Console
- Contains only canonical, indexable URLs
- Updated regularly
- Proper formatting

**Site Architecture**
- Important pages within 3 clicks of homepage
- Logical hierarchy
- Internal linking structure
- No orphan pages

**Crawl Budget Issues** (for large sites)
- Parameterized URLs under control
- Faceted navigation handled properly
- Infinite scroll with pagination fallback
- Session IDs not in URLs

## Indexation

**Index Status**
- site:domain.com check
- Search Console coverage report
- Compare indexed vs. expected

**Indexation Issues**
- Noindex tags on important pages
- Canonicals pointing wrong direction
- Redirect chains/loops
- Soft 404s
- Duplicate content without canonicals

**Canonicalization**
- All pages have canonical tags
- Self-referencing canonicals on unique pages
- HTTP → HTTPS canonicals
- www vs. non-www consistency
- Trailing slash consistency

## Site Speed & Core Web Vitals

**Core Web Vitals**
- LCP (Largest Contentful Paint): < 2.5s
- INP (Interaction to Next Paint): < 200ms
- CLS (Cumulative Layout Shift): < 0.1

**Speed Factors**
- Server response time (TTFB)
- Image optimization
- JavaScript execution
- CSS delivery
- Caching headers
- CDN usage
- Font loading

**Tools**
- PageSpeed Insights
- WebPageTest
- Chrome DevTools or Lighthouse CLI: If PageSpeed Insights is unavailable, run a local Lighthouse navigation audit in DevTools, or without a display use `npx -y lighthouse <url> --chrome-flags="--headless=new" --output=json --output-path=./lighthouse.json`. Use the default mobile settings and add `--preset=desktop` for a desktop comparison. Label the results as lab data and report unavailable field metrics as unmeasured.
- Search Console Core Web Vitals report

## Mobile-Friendliness

- Responsive design (not separate m. site)
- Tap target sizes
- Viewport configured
- No horizontal scroll
- Same content as desktop
- Mobile-first indexing readiness

## Security & HTTPS

- HTTPS across entire site
- Valid SSL certificate
- No mixed content
- HTTP → HTTPS redirects
- **Back-button hijacking:** from a controlled referring page, open key landing pages and ad-destination URLs with representative campaign parameters; press Back immediately and after normal interaction. Confirm it returns to the prior page without forced history entries, redirects, or an unexpected interstitial. Test desktop and mobile with third-party tags active; inspect history/navigation handlers if it fails. Do not generate paid ad clicks for this check. Distinguish normal in-app route history from trapping the visitor. Google's [malicious-practices policy](https://developers.google.com/search/docs/essentials/spam-policies#malicious-practices) covers this behavior, including when a third-party advertising script causes it.
- HSTS header (bonus)

## URL Structure

- Readable, descriptive URLs
- Keywords in URLs where natural
- Consistent structure
- No unnecessary parameters
- Lowercase and hyphen-separated
