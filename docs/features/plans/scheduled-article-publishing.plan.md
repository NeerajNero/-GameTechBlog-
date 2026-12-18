# Scheduled article publishing

## Goal

Let Neeraj choose a publication date and time after reviewing an illustrated MDX draft, similar to scheduling a YouTube Short. Publish automatically when due, with a clear status and a way to cancel or reschedule beforehand.

## Classification

Risky feature. Scheduled jobs, repository permissions and production deployments are involved. Plan approval is required before implementation. Follow the risky lane in `docs/flow-policy.md`; API integration is unnecessary unless an API contract is introduced.

## Current behavior

`getPublishedArticles()` in `apps/web/lib/content/articles.ts` excludes drafts only. `publishedAt` controls ordering and metadata, and does not delay publication. Vercel builds the site from repository content. Changing a date alone cannot schedule a post.

## Proposed workflow

Implementation update, 18 December 2026. The repository is public. Use the
[encrypted queue and activation procedure](../article-scheduling.md) for the
chat phase. Dashboard work is deferred. The local implementation does not
activate GitHub Actions or change Vercel settings.

1. Draft and review locally using the existing publish-article workflow. Keep `draft: true` and unapproved files, assets and interview notes out of commits and uploads.
2. After explicit approval of the reviewed version and publication time, record the approved MDX in a separate scheduling directory outside `apps/web`. Record the requested time in UTC and display it to Neeraj in Asia/Kolkata. Commit only the approved material with authorization. Keep the article out of the live content directory until due.
3. Run a GitHub Actions scheduled check, initially every 15 minutes, with a manual run option. Check the default branch for approved, due items. Validate slug uniqueness, frontmatter, assets and approval records. Promote each due file into `apps/web/content/articles/`, set `draft: false` and set `publishedAt` to the approved time.
4. Run article validation, lint, typecheck and build before committing the promotion. Push only intended changes to the production branch using the least permissions required. Serialize runs and handle concurrent branch changes safely.
5. Trigger the production deployment and verify the public article, listing and sitemap. Report failures in Actions and provide a retry path. A scheduled time is a target, since Actions and deployment can be delayed.

## Controls and failure handling

- Provide a simple local command or documented workflow to list, reschedule and cancel approved entries. Any material content change requires fresh review and approval.
- Never promote missing or invalid approval records. Keep failed entries queued for retry and prevent duplicate publication.
- Restrict the automation to the intended content paths and branch. Confirm branch protection permits the chosen bot identity. Prefer the built-in GitHub token where compatible.
- GitHub token pushes do not trigger additional GitHub Actions workflows. Validate within the publishing job and verify Vercel deployment behavior. If needed, use a protected Vercel Deploy Hook after a successful push and verify the resulting deployment. Keep hook URLs in secrets.
- If deployment fails after a push, retain the published commit and retry deployment without duplicating the article. Provide a documented rollback and manual publication procedure.
- Check repository visibility before choosing queue storage. Approved queued content committed to a public repository can be read before its scheduled website publication. If embargo secrecy is needed, use private storage and plan access controls separately.
- Keep the workflow manual until its permissions, scheduling and deployment behavior have been tested in a safe environment.

## Verification

- Test future, due, overdue, canceled, malformed and duplicate entries with a fixed clock.
- Test timezone conversion, simultaneous entries, retries and concurrent runs.
- Confirm queued content is absent from production routes, listings, taxonomy and sitemap before promotion.
- Confirm a promoted article appears with correct metadata, image credits and sitemap entry after deployment.
- Exercise build failure, denied push and deployment failure recovery. Verify the actual production branch and Vercel integration before enabling the schedule.

## Scope and decisions

No backend, database, CMS or YouTube integration is proposed. Start with one-off schedules in Asia/Kolkata. Exact-minute guarantees are outside this approach. Confirm repository visibility, desired timing tolerance, production branch and whether automatic production deployment is authorized during plan approval.

## References

- [GitHub scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
- [GitHub token behavior](https://docs.github.com/en/actions/concepts/security/github_token)
- [Vercel Deploy Hooks](https://vercel.com/docs/deploy-hooks)
