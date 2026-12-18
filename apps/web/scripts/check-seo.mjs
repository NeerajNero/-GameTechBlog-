import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import matter from "gray-matter";

const read = file => readFileSync(file, "utf8");
const output = path => read(".next/server/app/" + path);
const map = output("sitemap.xml.body");
const urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const origin = new URL(urls[0]).origin;
const production = process.env.VERCEL_ENV === "production" && Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim());
if (production) assert.equal(origin, "https://www.gametechguides.com");
assert(output("robots.txt.body").includes("Sitemap: " + origin + "/sitemap.xml"));

const expected = new Set(["/", "/articles", "/tags", "/categories", "/about", "/contact",
  "/privacy-policy", "/terms", "/editorial-policy", "/affiliate-disclosure"]);
const archives = new Map();
const articles = new Map();
function record(section, label, slug) {
  const path = "/" + section + "/" + label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!archives.has(path)) archives.set(path, new Set());
  archives.get(path).add(slug);
}

for (const file of readdirSync("content/articles").filter(name => name.endsWith(".mdx"))) {
  const { data } = matter(read("content/articles/" + file));
  if (data.draft) continue;
  const path = "/articles/" + data.slug;
  expected.add(path);
  articles.set(path, new Date(data.updatedAt).toISOString());
  record("categories", data.category, data.slug);
  for (const tag of data.tags) record("tags", tag, data.slug);
}

for (const [path, members] of archives) {
  if (members.size >= 2) expected.add(path);
}

assert.deepEqual(urls.sort(), [...expected].map(path => origin + path).sort(), "Unexpected sitemap URLs");
for (const [, block] of map.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const path = new URL(block.match(/<loc>([^<]+)/)[1]).pathname;
  assert.equal(block.match(/<lastmod>([^<]+)/)?.[1], articles.get(path), path);
}

const pages = new Set([...expected, ...archives.keys()]);
for (const path of pages) {
  const html = output((path === "/" ? "index" : path.slice(1)) + ".html");
  const canonical = origin + (path === "/" ? "" : path);
  const robots = !production ? "noindex, nofollow" : expected.has(path) ? "index, follow" : "noindex, follow";
  assert(html.includes('name="robots" content="' + robots + '"'), path + " robots");
  assert.equal(html.match(/rel="canonical"/g)?.length, 1, path);
  assert(html.includes('rel="canonical" href="' + canonical + '"'), path + " canonical");
  assert(html.includes('property="og:url" content="' + canonical + '"'), path + " OG URL");
  for (const [, json] of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) {
    assert(!json.includes("https://gametechguides.com"), path + " JSON-LD host");
  }
  for (const slug of archives.get(path) ?? []) {
    assert(html.includes('href="/articles/' + slug + '"'), path + " missing " + slug);
  }
}
console.log("Verified " + pages.size + " pages, " + urls.length + " sitemap entries and " +
  (pages.size - urls.length) + " excluded archives on " + origin);
