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

// Inspect visible policy content, excluding the footer and Next hydration data.
const policy = read("privacy-policy.html").match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
assert(policy, "Missing privacy policy body");
const copy = policy.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
for (const disclosure of [
  /Google AdSense/, /prior visits/, /IP address/, /European Economic Area/,
  /United Kingdom/, /Switzerland/, /Consent, Do not consent or Manage options/,
  /withdraw consent/i, /Privacy and cookie settings/i, /US states/,
  /opt out of the sale or sharing/i, /targeted advertising/i,
  /Do Not Sell or Share My Personal Information/
]) assert.match(copy, disclosure);
assert.doesNotMatch(copy, /choose non-personalized ads instead/i);
for (const href of [
  "/", "#privacy-contact", "mailto:gametechguides@gmail.com",
  "https://www.google.com/settings/ads", "https://www.aboutads.info/choices",
  "https://policies.google.com/technologies/partner-sites"
]) assert(policy.includes(`href="${href}"`), "Missing privacy link " + href);
assert(policy.includes('id="privacy-contact"'));
assert.doesNotMatch(policy, /<iframe\b|<script\b/i);

const ads = read("ads.txt.body").trim();
if (client) {
  const { headers } = JSON.parse(read("ads.txt.meta"));
  assert.match(headers["content-type"], /^text\/plain\b/i);
  assert.doesNotMatch(read("robots.txt.body"), /^Disallow:\s*\/ads(?:\.txt)?\s*$/im);
  assert.equal(ads, `google.com, ${client.slice(3)}, DIRECT, f08c47fec0942fa0`);
} else {
  assert.equal(JSON.parse(read("ads.txt.meta")).status, 404);
  assert(!ads.includes("pub-"));
}
console.log(`AdSense checked on ${pages.size} pages. ${loaders} loaders. Privacy, verification and ads.txt passed.`);
