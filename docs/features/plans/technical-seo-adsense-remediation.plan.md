# Technical SEO and AdSense remediation

18 December 2026. The host, archive and release check changes shipped in 8617a34. Vercel uses a permanent 308 to www. The URL helper normalizes the legacy apex setting. Editorial work and Search Console follow-up remain separate. Deployment, indexing, advertising and workflow changes require approval under the risky lane in docs/flow-policy.md. Keep the scheduled article queue intact. Treat AdSense resubmission as a separate decision.

## Pre-deployment evidence and limits

- Search indexing data alone cannot identify the cause of an AdSense decision.
- The live sitemap contains 73 URLs, including 9 articles, 46 individual tags and 8 individual categories. Of these, 40 tags and 7 categories contain one article each. Recount at deployment because scheduled releases change the totals.
- All nine article URLs tested resolve to www and declare the apex host as canonical. The apex router guide, home, sitemap, robots, ads.txt and sampled archives return 307 to www. The sitemap and robots sitemap declaration point back to the apex.
- Keep Search Console exports private. Compare article results across both hosts and collect URL-level examples before investigating exclusions.

## 1. Protect the release check first

In .github/workflows/scheduled-articles.yml use the final HTTPS host for the sitemap, article list and article fetches. Require final HTTP 200 and verify the expected slug, page canonical and listing. If following redirects, limit hops and reject unexpected hosts. Keep queue timing, publication approval, credentials and write permissions unchanged. Test with an existing article and a missing slug in read-only mode. A manual empty-queue run alone skips the live check.

Check the current release and remote main before editing or deploying. If a publication push succeeded and verification failed, check the actual URL, sitemap and listing before any retry. Never requeue an already released post. Avoid a competing deployment during a scheduled release.

## 2. Align the production host

Prefer https://www.gametechguides.com because it already serves the site. Record Vercel project, domain rules, production environment values and deployment ID before changes. Confirm both domains have valid TLS and ownership. Set production NEXT_PUBLIC_SITE_URL to the www origin and redeploy. Once verified, change the existing apex-to-www redirect to a permanent 308 or 301 in Vercel, preserving paths and query strings. Keep one redirect owner. Avoid an opposing Next.js redirect.

Check lib/seo/urls.ts, metadata.ts, structured-data.ts, app/robots.ts, app/sitemap.ts and hardcoded site links under apps/web. Preserve slugs. Verify each sitemap URL returns 200 directly, HTML pages have one self-canonical, and Open Graph, internal JSON-LD URLs, breadcrumbs, robots and sitemap agree. Test HTTP and HTTPS on both hosts for loops, chains and dropped query parameters. Verify ads.txt is reachable from the root and matches the configured publisher. Preview and local builds must remain non-indexable.

## 3. Reduce repetitive archive pages

Add one eligibility rule shared by archive metadata and sitemap generation. Keep article discovery links and all existing archive URLs working. Start with noindex,follow on singleton tag and category detail pages. Review the remaining archives for overlapping lists and useful context before keeping them indexable. Two articles alone do not establish value. Keep the directories /tags and /categories subject to their own usability review. Provide curated reading paths for priority topics. Defer category renames, merges and deletions until a URL map exists.

Exclude noindex pages from the sitemap. Allow crawling so engines can see noindex. Keep published articles indexable independently of their taxonomy. Omit build-time lastModified values for unchanged static and archive pages or derive trustworthy dates. Keep real article updatedAt. The initial singleton rule would leave 26 sitemap entries at this baseline. This is a check on the rule, not a quota.

Test empty, singleton and multi-article archives, a second article going live, drafts, queued articles and missing URLs. Ensure no orphaned posts. Run lint, typecheck, article:verify, scheduler tests and a separate production-like build with production indexing flags. Inspect rendered metadata, sitemap, navigation, social cards and mobile and desktop layouts.

## 4. Improve reader value and check ad eligibility

- Start with the existing router guide. Ask Neeraj for a network diagram or setup photos, host and client models, room layout and a reproducible wired versus Wi-Fi comparison. Verify absolute technical claims. Include symptoms, what changed, results and limitations. Preserve the URL.
- For the SSD guide, document a real library move with available space, time, and a launch check. For Elden Ring, illustrate a tested early route and one mistake. For Total Overdose, anchor the retrospective in specific gameplay memories. Interview first and obtain separate approval for each revised article and asset.
- Review all articles for accurate credits, useful internal links, unique titles and descriptions, image rights, visible authorship and working images. Verify About, Contact, editorial, privacy, terms and affiliate pages from the footer. Check whether the actual consent experience matches the privacy copy, including certified CMP configuration for relevant regions. Check AdSense site status and ad exclusions for sparse navigation, error and preview pages. Keep the publisher ID environment-gated. No new ad placements or trackers in this project.

## 5. Validate and decide on review

Use a Search Console domain property or verified www property. Submit the final canonical sitemap. Obtain example URLs for redirect errors and duplicates without selected canonicals. Inspect those first, then sample discovered and crawled exclusions, prioritizing published articles. Verify expected alternatives and redirects before treating exclusions as defects. Check user-declared and Google-selected canonicals after recrawl. Request indexing for materially changed priority pages and validate resolved error groups.

Record the release date. Compare article-level indexed coverage, clicks, impressions and CTR over comparable 28-day windows combining both hosts. Track the router guide separately. An intentional drop in indexed archive URLs is expected. Do not use raw indexed count, word count, traffic or a fixed waiting period as an approval threshold.

Recommend requesting review only after production checks pass, significant editorial improvements are live, consent and policy checks are complete and outstanding high-priority article issues are resolved. Document before/after evidence and obtain Neeraj's approval before submitting. Google makes the final decision.

## Recovery

Deploy workflow, host and archive changes separately. Retain a known good deployment and record the prior redirect and environment values. Restore the prior redirect and matching environment if routing fails. Roll back metadata and sitemap rules together if articles disappear. Reconcile newer publication commits before restoring a deployment. Recheck live articles, queue, sitemap and ads.txt, then update the project status and release notes.

## Official references

- [Google canonical signals](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [AdSense site readiness](https://support.google.com/adsense/answer/7299563?hl=en)
- [Google consent requirements](https://support.google.com/adsense/answer/13554116?hl=en)
