import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import matter from "gray-matter";

const directory = "content/articles";
const published = new Map();
const sitemap = readFileSync(".next/server/app/sitemap.xml.body", "utf8");
for (const file of readdirSync(directory).filter(name => name.endsWith(".mdx"))) {
  const { data, content } = matter(readFileSync(`${directory}/${file}`, "utf8"));
  assert.equal(sitemap.includes(`/articles/${data.slug}</loc>`), !data.draft, `Sitemap mismatch for ${file}`);
  if (data.draft) {
    assert.ok(!existsSync(`.next/server/app/articles/${data.slug}.html`), `Draft rendered in production: ${file}`);
    continue;
  }
  assert.ok(!content.includes("Add your notes, evidence and a relevant internal link here."), `Unfinished draft in ${file}`);
  assert.notEqual(data.seoDescription, data.title, `Replace the default SEO description in ${file}`);
  published.set(data.slug, content);
}

const guideTools = new Map([
  ["best-router-setup-ps-remote-play-steam-link", "remote-play-troubleshooter"],
  ["best-ssd-setup-large-gaming-libraries", "ssd-storage-calculator"]
]);
let tables = 0;
for (const [slug, content] of published) {
  const html = readFileSync(`.next/server/app/articles/${slug}.html`, "utf8");
  for (const [guide, id] of guideTools) {
    assert.equal(html.includes(`aria-labelledby="${id}"`), slug === guide, `${slug}: unexpected ${id} placement`);
    if (slug === guide) assert.ok(html.includes(`href="#${id}"`), `${slug}: missing tool link`);
  }
  const expected = content.split(/^```/m).filter((_, index) => index % 2 === 0)
    .join("\n").match(/^\|(?:\s*:?-{3,}:?\s*\|)+\s*$/gm)?.length ?? 0;
  const actual = html.match(/<table\b/g)?.length ?? 0;
  assert.ok(actual >= expected, `${slug}: expected ${expected} tables, found ${actual}`);
  tables += actual;
  for (const [, target] of html.matchAll(/href="\/articles\/([^"?#/]+)/g)) {
    assert.ok(published.has(target), `${slug}: broken article link to ${target}`);
  }
  assert.ok(!html.includes("More gaming-tech stories soon"), slug);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes(`id="${id}"`), `${slug}: missing section ${id}`);
  }
}
const home = readFileSync(".next/server/app/index.html", "utf8");
const stories = [...home.matchAll(/href="\/articles\/([^"]+)"/g)].map(match => match[1]);
assert.equal(stories.length, new Set(stories).size, "Duplicate homepage stories");
assert.ok(stories.every(slug => published.has(slug)), "Unpublished homepage story");
console.log(`Verified ${published.size} articles and ${tables} tables.`);
