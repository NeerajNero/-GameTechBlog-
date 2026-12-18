---
name: publish-article
description: End-to-end workflow for creating and publishing a GameTechGuides article — MDX file, frontmatter, scan-friendly structure, Cloudinary images, SEO checks, and build verification. Use when asked to write, draft, publish, or expand a blog article for this site.
---

# Publish Article

Use this skill whenever a new article is created or an existing one is meaningfully expanded.

## Interview first

Check for existing posts, drafts and answers in the conversation. Ask two or three focused questions and wait. Tailor them to the topic. For a retrospective, ask about a specific memory and what changed. For a guide, ask about the setup, steps and observed result. Find out who the piece should help. Follow up only on missing details that matter, including available photos, screenshots, permissions and credit. Accept short answers. Handle the headline, slug, structure, taxonomy and SEO yourself.

Create a local draft with `npm.cmd --prefix apps/web run article:new -- "Title" "Category" "Tag"` or revise the existing draft. Replace all example text. Keep `draft: true`. For changes to a live post, keep a separate local working copy until approved. Do not commit interview notes or unapproved drafts.

## Draft

1. **Brief first.** For a new article, fill `templates/article-brief.md` mentally or on disk: who it is for, the problem it solves, and the practical angle. Check `docs/content-strategy.md` for fit.
2. **Create the MDX file** at `apps/web/content/articles/<slug>.mdx`. The `slug` frontmatter field MUST equal the filename (build fails otherwise).
3. **Frontmatter contract** — all required by `apps/web/lib/content/frontmatter.ts`:
   - `title`, `slug`, `description`, `category`, `tags[]`, `author`, `publishedAt`, `updatedAt`, `featured`, `draft`, `seoTitle`, `seoDescription`
   - Optional: `coverImage`, `coverImageAlt` (required if coverImage is a real image), `coverImageCredit`, `quickTake`
   - Use `author: "Neeraj Sharma"` for Neeraj's articles and spell his name the same way in photo and screenshot credits. Preserve the actual creator's name for third-party media.
   - For a YouTube channel link, use `siteConfig.youtubeUrl` from `apps/web/lib/site/config.ts` as the reference. The handle is `@GameTechGuidess`, with two final `s` characters. Use the specific video URL when citing a video.
   - Reuse categories/tags from existing articles (`apps/web/lib/content/taxonomy.ts`); a new category needs a description added there.
4. **Structure** (scan-friendly pattern from `docs/content-site-patterns.md`):
   - Strong 2–3 sentence intro, no throat-clearing.
   - `<ArticleQuickTake items={[...]} />` near the top for guides/reviews.
   - H2 sections that each deliver one decision or answer; tables for comparisons.
   - `<ArticleImage src alt caption credit />` for media, `<ArticleReadMore title>` for optional depth, `<ArticleVerdict>` to close reviews/opinions.
   - 900+ substantive words for guides. Thin content risks AdSense "low value content" flags.
5. **Images** — Include a cover and relevant inline visuals. Prefer Neeraj’s own photos and screenshots. Inspect images for private details and add accurate alt text, captions and credits. When originals are unavailable, create an original illustration or diagram where appropriate and label it honestly. Never simulate evidence of a test or gameplay. Flag missing essential screenshots. Use approved Cloudinary URLs or local preview files under `apps/web/public/images/articles/<slug>/`. Keep preview files out of commits and deployments until approved. Get permission before uploading new assets externally. See `docs/image-handling.md`.
6. **Voice rules**: practical and hype-free; India-specific context where pricing/thermals/availability matter; opinions labeled; no invented personal experience; no piracy/ROM/bypass content; disclose affiliate links in-article if ever present.
7. **SEO pass**: run `templates/article-seo-checklist.md` — unique seoTitle (≤60 chars ideal), seoDescription (~150 chars), internal links to 1–3 related articles, honest description.
8. **Review in chat** — Run `npm.cmd --prefix apps/web run article:preview` and inspect the draft at `/articles/<slug>` on the local server. Production builds skip draft bodies. Check desktop and mobile, links, images, headings, tables and the SEO panel. Share an accessible local preview, the MDX file, proposed URL, SEO title and description, image credits, sources and outstanding questions. Ask for edits or explicit permission to publish this version. Stop here. Revise and show the updated preview after changes. Neither silence nor a request for edits authorizes publication.

## Local image inbox

Use the [local image workflow](../../../docs/image-handling.md#local-inbox-on-windows)
when Neeraj provides a folder or drops photos into the inbox. Inspect and select
the originals, prepare copies, write captions, alt text and credits, and show the
local preview. Upload only the approved selection. Verify the resulting URLs
before scheduling. Never ask for a Cloudinary secret in chat.

## Scheduled publication

When Neeraj explicitly approves scheduling the reviewed version, follow
[article scheduling](../../../docs/features/article-scheduling.md). Keep the
draft flag true in the encrypted queue until release. Confirm the exact IST
time, queue status and whether automatic publishing is enabled. Stop after
scheduling. Use the immediate publication steps below only for a release now.

## After explicit approval to publish

Finalize approved images, set actual dates and switch `draft` to false. Preserve existing URLs and original publication dates on updates. Stop local preview before building. Run `npm.cmd --prefix apps/web run article:verify` and verify the following checks.
   ```bash
   pnpm --dir apps/web lint
   pnpm --dir apps/web typecheck
   pnpm --dir apps/web build
   ```
   Build runs frontmatter validation. Then smoke-check `/articles/<slug>`, `/articles`, the category page, and `/sitemap.xml`.
9. **Record**: bump `updatedAt` on meaningful edits; note the publish in `docs/context/current-status.md` when the change is durable.

## Done means

Build passes, the article renders with correct hero/quick-take/verdict, it appears in listings and sitemap, and no placeholder text or images remain.
