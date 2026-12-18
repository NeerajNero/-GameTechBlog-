# Chat-based article scheduling

## What to say

- “Schedule this reviewed version for 25 December 2026 at 6 PM IST.”
- “Show my schedule for next week.”
- “Move the Steam Link article to 27 December at noon.”
- “Cancel the Steam Link article and keep the draft.”

Use Asia/Kolkata unless Neeraj specifies another zone. Resolve relative dates to a calendar date and echo the exact IST time. Clarify ambiguous dates, missing approval or an unclear article. The schedule request must identify the reviewed version. Follow the existing interview, local preview, SEO, image permission and publication approval process. A material edit requires cancellation and a fresh review.

## Operator procedure

Check the latest default branch and outstanding changes first. Use a clean checkout with the same key for queue operations. Run these commands from the repository root.

```text
npm.cmd --prefix apps/web run article:schedule -- list
npm.cmd --prefix apps/web run article:schedule -- add article-slug "2026-12-25 18:00" --approved
npm.cmd --prefix apps/web run article:schedule -- reschedule article-slug "2026-12-27 12:00" --approved
npm.cmd --prefix apps/web run article:schedule -- cancel article-slug
```

Only use --approved following explicit approval in chat. The first version supports new untracked MDX drafts with finalized Cloudinary cover and ArticleImage URLs. Check image availability, credits and internal links during review. Cloudinary uploads need separate permission and may be accessible by URL before publication. Keep notes, local preview assets and unapproved material out of Git.

Adding moves the local draft into an encrypted JSON file in scheduled-articles/. Cancellation restores the original untracked draft. Inspect the diff, stage only the intended encrypted entry or its removal, and land that change on the default branch with authorization. Never stage the restored draft. Verify the remote result before reporting a schedule, reschedule or cancellation as effective. If the release already landed, stop and report its status. A published article needs a separate editorial decision.

Report the article, date, time, proposed URL and whether the change is local, queued remotely, due or live. Check the Actions run and public URL before claiming publication. When the worker is disabled, explicitly say that automatic release is pending setup.

## One-time activation

1. The repository is public. Each encrypted entry uses AES-256-GCM with a random IV and authenticates the UTC release time. The time, ciphertext size and SHA-256 hash of the slug are public. A guessed slug can be checked against its hash. Treat repository writers and workflow code as trusted. Restrict write access and review workflow changes.
2. Run the schedule command with init once per repository. Back up the 64-character hex key in the Git directory (gtg-schedule.key) in a password manager. Reuse it for other checkouts. Never print it in chat or commit it. Restore the existing key if lost locally. Changing the key without re-encrypting entries prevents decryption.
3. Configure the same value as the GitHub Actions secret ARTICLE_SCHEDULE_KEY. With authenticated GitHub CLI, PowerShell can pipe the key directly without displaying it.
   ```powershell
   Get-Content -Raw -LiteralPath (Join-Path (git rev-parse --absolute-git-dir) 'gtg-schedule.key') | gh secret set ARTICLE_SCHEDULE_KEY
   ```
4. Land the workflow on main. Confirm main is still the default and Vercel production branch, that Actions can push the release commit under branch protection, and that Vercel accepts the bot identity. Keep ARTICLE_SCHEDULER_ENABLED unset during rehearsal. Test a due synthetic entry in an isolated repository and Vercel test project. Manual dispatch with publish unchecked validates due entries without pushing. An empty queue exercises only the clock check. Public Actions logs can show due slugs and build errors.
5. After a successful rehearsal and authorization for production activation, set repository variable ARTICLE_SCHEDULER_ENABLED to true. Article clock requests scheduled runs at minutes 06, 21, 36 and 51 UTC each hour. GitHub can delay or drop scheduled events. Manual dispatch of Scheduled articles also needs publish checked to push. Disable the variable and stop in-flight runs to pause.

## Queue push fallback

A queue JSON change on main arms independent checks for the first four distinct
release times within seven days. Overdue entries share one immediate check.
Confirm the intended UTC timestamp in the slots summary and verify that the
corresponding job is waiting or has succeeded before reporting backup coverage.
Each push computes a fresh set of slots. A release pushed by the Actions token
does not automatically arm another set.

The repository has dedicated GitHub environments named article-delay-N where
N is the configured wait timer in minutes. For another repository, provision
1, 60, 120, 180, 240, 300, 360, 720, 1080, 1440, 2880, 4320, 5760, 7200,
8640 and 10080 before enabling the fallback. Do not add secrets or reviewers.
The jobs wait in sequence for days, six-hour blocks and hours, then use a
hosted runner for the remaining time, at most 60 minutes. Missing timers
can cause the final wait to fail its duration check. Waiting jobs have no
repository permissions. The publisher checks the
latest main branch after waiting, so a cancelled or moved article stays out of the
release. The timer and fallback share the same publication lock. Stop in-flight
jobs as well as disabling the variable for an emergency pause.

For later slots or those outside the first four, verify Article clock has
recent schedule events. If cron is unhealthy, flag uncovered slots and
arrange a follow-up within the window. The fallback only looks ahead on push.
An empty-queue installation push exercises the one-minute timer and clock
check with no draft. Check the event type separately to verify cron.
Manual dispatch of Article queue fallback lists slots only. To release overdue
entries, use Scheduled articles with publish enabled after checking the queue.

## Recovery

- Check the Actions event type. A successful manual dispatch does not prove the timer fired. If a slot passes without a scheduled run, check the remote queue, current main commit, in-flight runs and live site before dispatching the workflow with publish enabled. Never manually re-add a released file.

- Before push, any failure leaves the remote queue intact. Fix the failing entry or checks and run again. A batch fails together. Concurrent updates reject a stale push. Never force push.
- After push, the release commit is authoritative. If the site check fails, inspect Vercel and redeploy the same commit if needed. Verify the URL, article index, category and sitemap. Do not queue a duplicate.
- For rollback, disable the worker, cancel any running release and review a revert of the release commit. A revert restores due entries, so cancel or reschedule those before re-enabling. Verify the site again.
- Run npm.cmd --prefix apps/web run article:schedule:test for isolated local tests. The dashboard is deferred.
