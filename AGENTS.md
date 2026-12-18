# Agent Index

## Public name and YouTube

- Use **Neeraj Sharma** for the site's author byline, profile, and credits for Neeraj's own photos and screenshots.
- Use **@GameTechGuidess** for YouTube, including the final double `s`. The channel URL is `https://www.youtube.com/@GameTechGuidess`.
- Use `apps/web/lib/site/config.ts` as the reference for the public author name and YouTube URL. Check any new byline, credit, or channel link against it before review.

## Article requests in chat

When Neeraj supplies a blog topic or asks for a post, follow the tracked
[publish-article skill](claude-setup/skills/publish-article/SKILL.md).
Interview him first. Prepare an illustrated MDX draft and SEO for review.
Keep `draft: true` until he explicitly approves publishing the reviewed version.
Keep interview notes and unapproved material out of commits, uploads and deployments.

For chat requests to schedule, list, reschedule or cancel articles, follow
[article scheduling](docs/features/article-scheduling.md). Use IST by default.
Only queue an explicitly approved version. Distinguish local changes from a
confirmed remote schedule and a verified live release.

This repo is the GameTechGuides production content site (live at https://gametechguides.com): Next.js App Router + Tailwind + local MDX articles under `apps/web/`. There is no backend, database, Docker, SDK, or mobile target — see README "Project Boundaries". Start with [START_HERE.md](START_HERE.md) and [FLOW_README.md](FLOW_README.md).

## Wired for Claude Code (`.claude/`)

These are the live, invocable definitions:

- Subagents (`.claude/agents/`): `content-frontend` for site UI/SEO/layout work, `site-reviewer` for correctness + policy review, `article-writer` for MDX article drafting and expansion.
- Skills (`.claude/skills/`): `publish-article` for the end-to-end article workflow, `adsense-compliance` for monetization/policy tasks.
- Slash commands (`.claude/commands/`): `/classify`, `/plan`, `/approve`, `/implement`, `/verify`, `/test`, `/review`, `/finalize`, `/context-update`, and support commands — thin wrappers around the full specs in `commands/`.

## Reference prompts (root `agents/`)

The original starter-pack role prompts remain as reference documentation:

- [agents/frontend-agent.md](agents/frontend-agent.md) — generic web/mobile frontend prompt; the wired `content-frontend` subagent is the content-site adaptation.
- [agents/review-agent.md](agents/review-agent.md) — generic review prompt; the wired `site-reviewer` subagent is the adaptation.
- [agents/fullstack-agent.md](agents/fullstack-agent.md), [agents/backend-agent.md](agents/backend-agent.md), [agents/infra-agent.md](agents/infra-agent.md) — deferred; only relevant if a future task explicitly reintroduces backend/infra scope. The same applies to the starter-pack skills in `skills/` (NestJS, Prisma, Docker, BullMQ, Expo, SDK).

## Key facts agents keep rediscovering

- Verify with: `pnpm --dir apps/web lint && pnpm --dir apps/web typecheck && pnpm --dir apps/web build`.
- Production indexing requires `VERCEL_ENV=production` + `NEXT_PUBLIC_SITE_URL` (see `apps/web/lib/seo/urls.ts`).
- AdSense is env-gated via `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (`apps/web/lib/site/adsense.ts`, `/ads.txt` route); no ad code loads until it is set.
- Article frontmatter is validated at build time by `apps/web/lib/content/frontmatter.ts`; slug must match filename.
- Monetization, deployment, and third-party-script changes are always the "risky" lane in [docs/flow-policy.md](docs/flow-policy.md).
