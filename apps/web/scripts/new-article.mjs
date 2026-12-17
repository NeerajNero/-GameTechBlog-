import { writeFileSync } from "node:fs";
import matter from "gray-matter";

const [title, category = "Opinion", ...tags] = process.argv.slice(2).map(arg => arg.trim());
const slug = title?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
if (!slug || !category || tags.some(tag => !tag)) {
  console.error('Usage: npm run article:new -- "Article title" "Category" "Tag 1" "Tag 2"');
  process.exit(1);
}
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(new Date());
const file = `content/articles/${slug}.mdx`;
const body = `Open with the reader's question and your answer.

<ArticleQuickTake verdict="Summarize the main takeaway.">

- Add a concrete example.
- Explain the most important limitation.

</ArticleQuickTake>

## What I found

Add your notes, evidence and a relevant internal link here.
`;
const draft = matter.stringify(body, {
  title, slug, description: title, category, tags,
  author: "Neeraj Kumar Sharma", publishedAt: date, updatedAt: date,
  featured: false, draft: true, seoTitle: title, seoDescription: title
});
try {
  writeFileSync(file, draft, { flag: "wx" });
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.error(`Already exists: ${file}. Choose a different title.`);
  process.exit(1);
}
console.log(`Created ${file}
Run npm run article:preview and visit http://127.0.0.1:3000/articles/${slug}
Before publishing, replace the example body and descriptions and check both dates.`);
