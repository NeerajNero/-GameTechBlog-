# Ads And Affiliate Patterns

## Disclosure Pattern

Every article with affiliate links should include a short disclosure near the first affiliate link or before product recommendations. Keep it clear and plain.

Example:

```text
This article may contain affiliate links. If you buy through these links, the site may earn a commission at no extra cost to you.
```

## Affiliate Placement Pattern

Use affiliate links where they help the reader:

- Product name in a recommendation.
- Comparison table action cell.
- "Best for" section.
- Setup checklist item.

Avoid placing affiliate links in every mention of a product.

## Product Table Pattern

Useful columns:

- Product/use case.
- Best for.
- Key strengths.
- Watch out for.
- India-specific note.
- Link.

## Ad Placement Pattern

AdSense is opt-in per page. Keep the shared layout free of ad scripts.
Only published articles with body content and a homepage with both editorial
picks and more stories render the loader. The listing, archives, policies,
drafts, previews and missing pages do not opt in. Use DocumentLink when
linking into or out of eligible pages so an executed script cannot persist
through client-side navigation. In-page links still use normal anchors.

The loader and homepage verification meta tag require a production build,
production indexing configuration and a valid NEXT_PUBLIC_ADSENSE_CLIENT_ID.
The ads.txt route remains tied to the configured publisher ID independently.
The verification tag can stay on a sparse homepage even when ads are off.
Keep the route checks in scripts/check-adsense.mjs aligned with any changes.
Run them from apps/web after a build with the same environment. The SEO
workflow exercises configured production, unconfigured production and
configured preview builds with a synthetic client ID where needed.

Before enabling ad serving, check consent, policy status and placement
exclusions in AdSense. Roll back by reverting the placement changes or,
to stop the loader entirely, clearing the client ID and redeploying. Clearing
the ID also removes verification and the ads.txt entry.

If manual placements come later, consider these positions.

- After the intro.
- Between major article sections.
- Before related articles.
- Desktop sidebar if the layout supports it.

Ads should not hide the answer, create layout shift, or make mobile reading feel cramped.

## Regional privacy checks

Google delivers regional controls through the existing loader. Keep the policy
page free of ad scripts and link readers back to the homepage. The static checks
verify the instructions and links, but cannot confirm Google's message delivery.

- The published English US opt-out message targets all current and future
  supported US states on gametechguides.com. Its optional logo is off.
- After approval, use [Google's test instructions](https://support.google.com/adsense/answer/10924669)
  in a clean browser profile on the homepage and an article. Test the European
  choices, reopening and withdrawing consent, and the US opt-out link after
  publication. Check desktop and mobile. Never click an ad during testing.
- Check the Sites table for ads.txt authorization after a recrawl. If it still
  says Not found, check the apex redirect, www response and crawler access.
  Verify Auto ads exclusions separately before enabling ads.

## Trust Rules

- Label sponsored or affiliate content.
- Keep recommendations current.
- Do not recommend a product only because it has an affiliate program.
- Mention drawbacks.
- Include India-specific constraints when relevant.
