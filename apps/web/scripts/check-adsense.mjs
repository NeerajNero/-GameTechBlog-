import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

// Inspect the actual static output, including Next's serialized Script props.
// No network requests or ad impressions are needed.
const root = ".next/server/app";
const read = file => readFileSync(join(root, file), "utf8");
const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();
const enabled = Boolean(client && process.env.VERCEL_ENV === "production" &&
  process.env.NEXT_PUBLIC_SITE_URL?.trim() && process.env.GTG_PREVIEW_DRAFTS !== "1");
const pages = new Set(readdirSync(root, { recursive: true })
  .filter(file => file.endsWith(".html")).map(file => file.replaceAll("\\", "/")));
const eligible = new Set();
for (const file of readdirSync("content/articles").filter(f => f.endsWith(".mdx"))) {
  const { data, content } = matter(readFileSync(join("content/articles", file), "utf8"));
  const page = `articles/${data.slug}.html`;
  assert.equal(pages.has(page), !data.draft, page);
  if (!data.draft && content.trim()) eligible.add(page);
}
for (const page of ["index", "_not-found", "articles", "categories", "tags", "privacy-policy",
  "about", "terms", "contact", "affiliate-disclosure", "editorial-policy"]) {
  assert(pages.has(page + ".html"), "Missing page " + page);
}
if (read("index.html").includes(">More stories</h2>") && eligible.size) eligible.add("index.html");

let loaders = 0;
for (const page of pages) {
  const html = read(page);
  const expected = enabled && eligible.has(page);
  if (expected) {
    // A preload link can reference the same URL as the actual loader.
    const urls = html.replace(/<link\b[^>]*>/g, "").match(/adsbygoogle\.js\?client=ca-pub-\d+/g) ?? [];
    assert.deepEqual(urls, [`adsbygoogle.js?client=${client}`], page);
    loaders++;
  } else {
    assert.doesNotMatch(html, /adsbygoogle\.js|adsense-loader|pagead2\.googlesyndication\.com/, page);
  }
  const verification = html.match(/<meta name="google-adsense-account" content="([^"]+)"/)?.[1];
  assert.equal(verification, enabled && page === "index.html" ? client : undefined, page);
}

const ads = read("ads.txt.body").trim();
if (client) {
  assert.equal(ads, `google.com, ${client.slice(3)}, DIRECT, f08c47fec0942fa0`);
} else {
  assert.equal(JSON.parse(read("ads.txt.meta")).status, 404);
  assert(!ads.includes("pub-"));
}
console.log(`AdSense checked on ${pages.size} pages. ${loaders} loaders. Verification and ads.txt passed.`);
