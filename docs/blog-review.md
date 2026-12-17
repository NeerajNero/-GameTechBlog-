# GameTechGuides editorial and design review

December 17, 2026 · Local production build · Eight published articles

## First release

1. **Restore seven tables across six posts.** The built HTML contains paragraphs starting with pipe characters. Enable GitHub Flavored Markdown tables in [the MDX options](../apps/web/lib/content/mdx.tsx) and use the existing table wrapper. Verify two tables on the router guide and one each on SSD, Elden Ring, server, setup and Vita. Check wrapping at 390px and add a build test that fails on unrendered table separators.
2. **Correct two claims.** The Forza title and SEO title claim ten hours. The opening and captions say 8.6. Use “Forza Horizon 6 First Impressions After 8.6 Hours” and retain the existing URL. Remove “The store is gone” from the Vita conclusion. [PlayStation India](https://www.playstation.com/en-in/support/important-notice/) lists closure for July 2027.
3. **Give readers a next step.** Router, server and Elden Ring end in an empty recommendation panel. Link the router and server stories through competing backup traffic. Link Elden Ring to the setup story only if adding a relevant platform note. Otherwise offer a direct archive link until the companion guide exists.

## Second release

Keep the navy typography, teal accents, original photography and simple article URLs.

- [Homepage](../apps/web/app/page.tsx) — Lead with the first-salary Vita story and a large photo. Replace the six-line desktop introduction with “Gaming guides and stories from Neeraj’s setup.” Remove the three static labels. Show two distinct supporting stories, then the remaining five in date order. Exclude already displayed slugs before slicing each list. Avoid promising monitor and controller buying advice until it exists.
- [Article archive](../apps/web/app/articles/page.tsx) — Put a compact topic selector above the list. Move tags below it. Group existing categories into three browsing choices, Gaming setups, Games and retro, and Home tech. Preserve existing routes. There are eight single-post categories and 44 tag pages.
- [Article header](../apps/web/components/blog/article-header.tsx) — Combine byline, date and reading time on one compact row where possible. Put tags after the story. Keep the personal photo and credit. Give long guides jump links.
- **Acceptance checks** — At 390 × 844 the homepage and archive should each show a clickable story title and image. On desktop, the lead card should have a meaningful crop and no large gap above the link. Check the eight current posts appear once apiece across the homepage story sections.

## Editorial pass

| Existing post | Keep | Improve |
| --- | --- | --- |
| PS Vita | First salary, personal photos, collection | Lead with the purchase memory. Give FIFA 15 its own short anecdote. |
| PS5, Xbox and PC | Mood-based platform choices | Move the decision table up. Name one actual repeat purchase and explain the trade-off. |
| Old laptop server | Specific hardware and honest constraints | Add a diagram and separate currently running services from future plans. |
| Router guide | One-variable troubleshooting | Put the three diagnostic tests before the settings discussion. Add measured results when available. |
| SSD guide | Active versus archive split | Show a worked capacity calculation using one real library. Date any INR prices. |
| Elden Ring | Encouragement to leave hard fights | Add a spoiler-light first-hour checklist and a marked screenshot. |
| Forza | Supra, Chaser Zero and the after-work drive | Cut repeated playtime references. Link primary sources for quoted game details. |
| Total Overdose | Guitar gun memory | Open with that moment. Describe one combo and what went wrong on a failed attempt. |

## Next four posts in order

1. **Why I bought the same game twice** — Choose one game from the setup story. Compare platforms, actual costs if available, save continuity and which copy gets used. Gather the details before drafting.
2. **PS Remote Play stutters in one room** — Extend the router guide with a controlled comparison. Keep the client, game and resolution fixed. Record three sessions per location and show the results, including inconclusive ones.
3. **Three PS Vita games I’d still play on a short commute** — Revisit three owned games. Record time to meaningful play and ease of stopping. Link to the first-salary essay.
4. **How much SSD space do my games actually need?** — Capture installed sizes and free space, identify the active rotation and work out whether another drive is needed. Link to the broader SSD explainer.

Aim for one personal story and one tested guide per month. If the measurements are missing, publish the story first. Review actual search queries and clicks after a month if Search Console is available. This ordering reflects the existing library and available firsthand material, not measured keyword demand.
