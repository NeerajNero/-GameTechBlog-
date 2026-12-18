# Image Handling

## Current Policy

- Site assets stay in the repository.
- Article/media assets use Cloudinary delivery URLs when real images are available.
- Use the local inbox below or upload manually through the Cloudinary dashboard.
- The local tool is separate from the site. Keep credentials off GitHub, Vercel and the browser.

## Local inbox on Windows

Run `npm.cmd --prefix tools/article-images ci --ignore-scripts` on a fresh checkout. Open
`tools/article-images/setup.cmd` once and enter the API key and secret for dmnkwzic2.
Setup checks Cloudinary authentication before saving the pair encrypted for the current
Windows user in LocalAppData/GameTechGuides/cloudinary.xml. Never request keys in chat.
Run the setup again to replace them. The check requires permission to ping the Admin API. Uploads also require create permission in gaming-tech-blog/articles.

1. Place originals under `E:\my-blog\ArticleImages\inbox\<slug>`. Inspect ownership, private details and image quality with Neeraj. Use JPG, PNG, WebP or AVIF stills. Nothing uploads automatically on drop.
2. From the repo root run `node tools/article-images/images.mjs list <slug>` to create or list the folder. Run `node tools/article-images/images.mjs prepare <slug> "filename.jpg" <label>` per selected image. Use a descriptive lowercase hyphenated label. Originals stay intact. Processed WebP copies stay under ArticleImages/processed and the Git-ignored local preview folder.
3. Use the returned path in coverImage or a literal ArticleImage src. Write accurate alt text, captions and credits in the draft. Run the local preview. Never deploy the local public directory with preview files. Use a clean Git checkout for deployment.
4. Run `node tools/article-images/images.mjs review <slug>`. Show the exact images and draft to Neeraj. Obtain explicit upload approval. Cloudinary delivery URLs may be public before the article goes live.
5. From PowerShell run `powershell.exe -NoProfile -File tools/article-images/cloudinary.ps1 upload <slug> <approval-hash>` using the reviewed hash. For approval of only one photo, append its exact prepared filename as the last argument. Changes require another review. Only the referenced prepared images are sent. Matching WebP bytes reuse a cached URL within the article. Asset IDs use the article slug and content hash with overwrite disabled.
6. Check the resulting Cloudinary links, cover, inline images and credits in preview. The draft remains unpublished. Follow the normal article approval and scheduling flow. If a batch fails, completed uploads may already exist remotely. Resolve the failure and retry the same review if unchanged.

## Cloudinary Folder Convention

Use predictable folders:

```text
gaming-tech-blog/articles/{article-slug}/...
gaming-tech-blog/site/...
```

Examples:

```text
gaming-tech-blog/articles/best-ssd-setup-large-gaming-libraries/cover.jpg
gaming-tech-blog/site/default-og.jpg
```

## Manual Article Image Workflow

1. Use an image you own, created, licensed, or are otherwise allowed to use.
2. Optimize/crop it before upload where practical.
3. Upload it in the Cloudinary dashboard.
4. Copy the secure delivery URL from Cloudinary.
5. Paste it into article frontmatter as `coverImage`.
6. Add descriptive `coverImageAlt`.
7. Add optional `coverImageCredit` when attribution is needed.
8. Commit the MDX change.

## Frontmatter Fields

```yaml
coverImage: ""
coverImageAlt: ""
coverImageCredit: ""
```

Rules:

- Leave fields empty until a real image exists.
- Do not add fake Cloudinary URLs.
- `coverImageAlt` is required when `coverImage` points to a real image.
- `coverImageCredit` is optional but should be used when attribution is required.

## Safe Usage

The app should render images only when the image is safe:

- Cloudinary delivery URL starts with `https://res.cloudinary.com/`.
- Local image path exists under `apps/web/public/`.
- Value is not empty, placeholder, or TODO text.

If the image is missing or unsafe, the UI should render a styled fallback block instead of a broken image.

## SEO Rules

- Use image metadata only when the image is safe.
- Do not emit broken Open Graph image URLs.
- Do not emit broken JSON-LD image URLs.
- Do not emit null or undefined image fields.
- Real article cover images remain a separate content asset pass.

## Copyright And Licensing

Do not upload images unless you have rights to use them.

Avoid:

- Random images from search results.
- Game screenshots with unclear usage rights for commercial pages.
- Product photos copied from stores without permission.
- Images that require attribution but have no credit.

Prefer:

- Original screenshots or photos when allowed.
- Manufacturer press assets when terms allow usage.
- Licensed stock or generated images with clear commercial rights.
- Proper attribution in `coverImageCredit` when required.

## Free Plan Monitoring

Cloudinary's free plan has limits. Monitor usage in the Cloudinary dashboard, especially:

- storage
- bandwidth
- transformations
- monthly quota

Do not build upload automation until the manual workflow proves useful.
