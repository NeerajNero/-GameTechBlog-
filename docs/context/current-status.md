# Current Status

## Status

Phase 4A limits the AdSense loader to published article bodies and the
populated homepage. See [placement and verification checks](../ads-affiliate-patterns.md).
Phase 4B updates the privacy policy and tests the rendered consent instructions
and ads.txt in the SEO build matrix. As of December 19, 2026 AdSense lists both
the European and US messages as published. Regional delivery is unverified. See the
[regional checks](../ads-affiliate-patterns.md#regional-privacy-checks) before launch.

Use the www origin for production metadata and live release checks. Single-article
archives stay accessible and are excluded from the sitemap with noindex, follow.
The SEO workflow checks both production and preview builds.

Chat scheduling uses the [encrypted queue](../features/article-scheduling.md).
The GitHub worker defaults to disabled. Check the repository variable and
production deployment before confirming automatic publishing.

GameTechGuides is a live production content site at `https://www.gametechguides.com`.
The site has published articles, production SEO behavior, Search Console setup,
sitemap/robots, Cloudinary article image handling, logo/favicon assets,
scan-friendly article components, and future article pattern documentation.

## Completed

- 19 December 2026. Phase 3B updated the Elden Ring, Remote Play, SSD,
  home server and RTX 5070 Ti articles at their existing URLs. The Elden Ring
  cover and server access diagram are original, locally hosted SVGs.
- 18 December 2026. Phase 3A revised eight articles at their existing URLs.
  Updated networking, storage, console and gameplay guidance and corrected
  image credits.
  The Vita collection omits an unverified F1 edition. The queue and release
  workflows are unchanged.

- Project scope clarified as a content-first static site.
- Backend/database/admin/CMS/auth/payment/user-account work explicitly deferred.
- Local MDX article storage selected.
- Vercel deployment flow documented.
- Project-specific docs, feature docs, decision records, and article templates created.
- First MVP vertical-slice classification created at `docs/features/classifications/mvp-static-blog.classification.md`.
- First MVP vertical-slice plan created at `docs/features/plans/mvp-static-blog.plan.md`.
- Approval created at `docs/features/approvals/mvp-static-blog.approval.md`.
- Next.js App Router scaffold created at `apps/web/`.
- Three MDX sample articles created under `apps/web/content/articles/`.
- Basic layout, homepage, article listing, article detail, MDX rendering, and SEO metadata implemented.
- SEO foundation classification created at `docs/features/classifications/seo-foundation.classification.md`.
- SEO foundation implementation plan created at `docs/features/plans/seo-foundation.plan.md`.
- SEO foundation approval created at `docs/features/approvals/seo-foundation.approval.md`.
- SEO foundation implemented with sitemap, robots, metadata/canonical helpers, JSON-LD, and static trust/policy pages.
- SEO verification passed with lint, typecheck, build, dev-server smoke checks, and JSON-LD inspection.
- Cloudinary image foundation classification, plan, and approval artifacts created.
- Manual Cloudinary delivery workflow documented in `docs/image-handling.md`.
- Next.js image handling now allows Cloudinary delivery URLs and avoids rendering placeholder or missing cover images.
- Taxonomy/design classification created at `docs/features/classifications/taxonomy-design.classification.md`.
- Taxonomy/design implementation plan created at `docs/features/plans/taxonomy-design.plan.md`.
- Taxonomy/design approval created at `docs/features/approvals/taxonomy-design.approval.md`.
- Taxonomy/design implemented with category pages, tag pages, homepage polish, listing polish, article detail polish, navigation polish, and sitemap updates.
- Article image asset pass classification created at `docs/features/classifications/article-image-asset-pass.classification.md`.
- Article image asset pass plan created at `docs/features/plans/article-image-asset-pass.plan.md`.
- Manual image asset checklist created at `docs/image-asset-checklist.md`.
- Three sample articles now include real Cloudinary cover image URLs, alt text, and owner-credit frontmatter.
- Total Overdose nostalgia/opinion article is now published with Cloudinary cover metadata:
  - `apps/web/content/articles/total-overdose-underrated-ps2-masterpiece.mdx`
- Pre-launch review completed.
- Vercel launch checklist, domain setup guide, and environment variable guide created under `docs/deployment/`.
- Pre-launch lint, typecheck, build, smoke checks, sitemap/robots checks, and JSON-LD/canonical inspection passed locally.
- Vercel pre-domain deployment fix implemented so missing `NEXT_PUBLIC_SITE_URL` no longer blocks temporary Vercel builds.
- Vercel production/preview build simulations passed after the fix.
- Production-domain SEO and branding inspection completed for `https://www.gametechguides.com`.
- Production site is live at `https://www.gametechguides.com`.
- Search Console is configured for the production domain.
- Sitemap and robots are live for the production domain.
- Published articles are indexable in production when `NEXT_PUBLIC_SITE_URL=https://www.gametechguides.com` and `VERCEL_ENV=production`.
- Site branding changed from GameTechBlog to GameTechGuides in shared config, user-facing trust pages, package metadata, and article publisher JSON-LD.
- Local GameTechGuides brand assets are stored under `apps/web/public/brand/`.
- Header branding uses the local square icon, visible `GameTechGuides` text, and a compact subtitle; the wide logo is not used in the header.
- Browser/app icon support uses the Next.js App Router `apps/web/app/icon.png` convention.
- Favicon compatibility now includes stable `/favicon.ico`, `/icon.png`, and `/apple-icon.png` paths.
- Article detail pages use a polished hero, cinematic cover frame, quick-take box, richer MDX typography, optional `ArticleCallout`, `ArticleHighlight`, `ArticlePullQuote`, `ArticleQuickTake`, `ArticleReadMore`, and `ArticleVerdict` MDX components, and improved related article presentation.
- The Forza Horizon 6 hands-on article uses the scan-friendly MDX component pattern with a quick take, expandable detail sections, and final verdict block.
- Article templates and content/SEO workflow docs now point future articles toward the scan-friendly pattern.
- Trust and policy pages use production/live-site wording instead of launch-placeholder or MVP wording.
- Public contact email is configured as `gametechguides@gmail.com`.
- AdSense readiness pass completed (2026-08-18): privacy policy rewritten with the
  Google/third-party cookie disclosures and opt-out links required by AdSense's
  Required Content policy; terms gained copyright and advertising clauses.
- AdSense integration is wired env-gated: `apps/web/lib/site/adsense.ts`,
  conditional loader script in `apps/web/app/layout.tsx`, and an
  `apps/web/app/ads.txt/route.ts` route. Zero ad code ships until
  `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is set in Vercel.
- Default social share image created at `apps/web/public/images/og-default.jpg`
  (was previously referenced in site config but missing).
- Three thin articles expanded to ~1,000+ words each (router setup, SSD setup,
  Elden Ring beginner tips) with `updatedAt` bumped to 2026-08-18.
- Claude Code wiring added under `.claude/`: content-site subagents
  (`content-frontend`, `site-reviewer`, `article-writer`), skills
  (`publish-article`, `adsense-compliance`), and slash-command wrappers for the
  starter-pack feature flow. Root `agents/`, `skills/`, and `commands/` remain as
  reference documentation; `AGENTS.md` explains the split.

## Current Phase

Ongoing phase: production content growth, editorial quality, routine SEO checks,
and live-site maintenance.

## Deferred

- AdSense application (code-side readiness is done; apply after more articles are published and indexed).
- Analytics.
- Affiliate links.
- RSS feed.
- Backend, database, auth, CMS, admin, Docker, and user accounts.
- Google Rich Results Test validation for representative articles.

## Next Recommended Task

Continue publishing scan-friendly original articles (the main remaining AdSense
lever), then apply for AdSense using the `adsense-compliance` skill checklist.
Also validate representative live pages with Google Rich Results Test.

## Known Constraints

- This workspace is a Git repository.
- Backend, database, Docker, auth, CMS, admin, payments, and user accounts remain deferred.
- Article cover images for the first three sample articles use Cloudinary delivery URLs.
- Published Total Overdose article also uses a Cloudinary delivery URL for cover image.
- Core brand assets use local repo files under `apps/web/public/brand/` and `apps/web/app/icon.png`.
- Stable favicon assets use `apps/web/public/favicon.ico`, `apps/web/app/icon.png`, and `apps/web/app/apple-icon.png`.
- The wide logo asset appears to have a checkerboard-style background and should be re-exported or cleaned before public use.
- Cloudinary is delivery-only; no upload/admin system, SDK, signed uploads, credentials, or backend routes are included.
- RSS, analytics, affiliate links, backend, database, auth, CMS, and Docker remain deferred; AdSense code is wired but inert until `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is set.
- Vercel preview deployments can build without `NEXT_PUBLIC_SITE_URL` and should remain noindex.
- Production Vercel should keep `NEXT_PUBLIC_SITE_URL=https://www.gametechguides.com`.
- The public contact email is `gametechguides@gmail.com`.
- Historical reports, plans, and decisions may still use MVP terminology because they document earlier development phases.
