import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";

const ist = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Kolkata", dateStyle: "short", timeStyle: "short"
});
const digest = value => createHash("sha256").update(value).digest("hex");

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function checkSlug(slug) {
  check(typeof slug === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug), "Invalid article slug");
}

function timestamp(local, now) {
  const date = new Date(local?.replace(" ", "T") + ":00+05:30");
  check(Number.isFinite(+date) && ist.format(date) === local, "Expected a valid YYYY-MM-DD HH:mm in IST");
  check(+date > now, "Choose a future time");
  return date.toISOString();
}

function parseDraft(source, slug) {
  check(source.startsWith("---\n") || source.startsWith("---\r\n"), "Expected YAML frontmatter");
  const { data, content } = matter(source);
  check(data.slug === slug && data.draft === true, "Expected a matching draft");
  for (const key of ["title", "description", "author", "category", "seoTitle", "seoDescription", "coverImage", "coverImageAlt", "coverImageCredit"]) {
    check(typeof data[key] === "string" && data[key].trim(), "Missing " + key);
  }
  check(Array.isArray(data.tags) && data.tags.every(tag => typeof tag === "string") &&
    typeof data.featured === "boolean", "Invalid tags or featured flag");
  check(content.trim() && !content.includes("Add your notes, evidence and a relevant internal link here.") &&
    data.seoDescription !== data.title, "Unfinished article");
  const images = [data.coverImage];
  for (const [tag] of content.matchAll(/<ArticleImage\b[^>]*>/g)) {
    const src = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/)?.[1];
    check(src, "Use literal ArticleImage URLs");
    images.push(src);
  }
  for (const src of images) {
    check(/^https:\/\/res\.cloudinary\.com\/.+/.test(src) && !/placeholder|todo/i.test(src),
      "Use finalized Cloudinary images for scheduled articles");
  }
  return { data, content };
}

// Keep the key outside the Git working tree. Only the release step receives it in CI.
function localKeyPath(web) {
  const dir = execFileSync("git", ["rev-parse", "--absolute-git-dir"], { cwd: web, encoding: "utf8" }).trim();
  return join(dir, "gtg-schedule.key");
}

function keyFor(web) {
  const encoded = process.env.ARTICLE_SCHEDULE_KEY ||
    (!process.env.GITHUB_ACTIONS && readFileSync(localKeyPath(web), "utf8").trim());
  check(typeof encoded === "string" && /^[a-f0-9]{64}$/.test(encoded), "Missing or invalid ARTICLE_SCHEDULE_KEY");
  return Buffer.from(encoded, "hex");
}

function seal(slug, publishAt, source, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(publishAt));
  const body = JSON.stringify({ slug, source, approved: true });
  const ciphertext = Buffer.concat([cipher.update(body), cipher.final()]);
  return { publishAt, iv: iv.toString("hex"), tag: cipher.getAuthTag().toString("hex"),
    ciphertext: ciphertext.toString("base64") };
}

export function schedule(args, web = process.cwd(), now = Date.now()) {
  const [command, slug, local, approval] = args;
  const queue = resolve(web, "../../scheduled-articles");
  const article = name => join(web, "content/articles", name + ".mdx");
  const entry = id => join(queue, id + ".json");
  if (command === "init") {
    check(args.length === 1 && !process.env.GITHUB_ACTIONS && !process.env.ARTICLE_SCHEDULE_KEY, "Local setup only");
    check(!existsSync(queue) || !readdirSync(queue).some(file => file.endsWith(".json")), "Restore the existing key first");
    writeFileSync(localKeyPath(web), randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
    return ["Created local Git key. Back it up securely and configure ARTICLE_SCHEDULE_KEY in GitHub Actions."];
  }
  function read(id) {
    check(/^[a-f0-9]{64}$/.test(id), "Invalid entry name");
    const { publishAt, iv, tag, ciphertext } = JSON.parse(readFileSync(entry(id), "utf8"));
    check(typeof publishAt === "string" && new Date(publishAt).toISOString() === publishAt, "Invalid time");
    const key = keyFor(web);
    let item;
    try {
      const cipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "hex"), { authTagLength: 16 });
      cipher.setAAD(Buffer.from(publishAt));
      cipher.setAuthTag(Buffer.from(tag, "hex"));
      item = JSON.parse(Buffer.concat([cipher.update(Buffer.from(ciphertext, "base64")), cipher.final()]).toString());
    } catch {
      throw new Error("Invalid approval or schedule key");
    }
    checkSlug(item.slug);
    check(item.approved === true && digest(item.slug) === id, "Invalid approval");
    parseDraft(item.source, item.slug);
    return { ...item, publishAt };
  }
  function save(source, publishAt, replace = false) {
    const item = seal(slug, publishAt, source, keyFor(web));
    mkdirSync(queue, { recursive: true });
    const file = entry(digest(slug));
    const temp = replace ? file + "." + randomUUID() : file;
    writeFileSync(temp, JSON.stringify(item, null, 2) + "\n", { flag: "wx" });
    if (replace) renameSync(temp, file);
  }
  if (command === "list" || command === "due" || command === "release") {
    check(args.length === 1, "Unexpected arguments");
    const items = (existsSync(queue) ? readdirSync(queue) : [])
      .filter(file => file.endsWith(".json")).map(file => read(file.slice(0, -5)))
      .sort((a, b) => a.publishAt.localeCompare(b.publishAt) || a.slug.localeCompare(b.slug));
    if (command === "list") return items.map(item =>
      ist.format(new Date(item.publishAt)) + " IST  " + item.slug +
      (Date.parse(item.publishAt) <= now ? " (due)" : ""));
    const due = items.filter(item => Date.parse(item.publishAt) <= now);
    if (command === "release") {
      check(process.env.GITHUB_ACTIONS === "true" && process.env.RUNNER_ENVIRONMENT === "github-hosted",
        "Release only runs on GitHub-hosted runners");
      for (const item of due) check(!existsSync(article(item.slug)), "Slug conflict for " + item.slug);
      for (const item of due) {
        const { data, content } = parseDraft(item.source, item.slug);
        const output = matter.stringify(content, { ...data, draft: false,
          publishedAt: item.publishAt, updatedAt: item.publishAt });
        writeFileSync(article(item.slug), output, { flag: "wx" });
        unlinkSync(entry(digest(item.slug)));
      }
    }
    return due.map(item => item.slug);
  }
  checkSlug(slug);
  if (command === "cancel") {
    check(args.length === 2, "Expected cancel <slug>");
    const item = read(digest(slug));
    writeFileSync(article(slug), item.source, { flag: "wx" });
    unlinkSync(entry(digest(slug)));
    return ["Restored local draft " + slug];
  }
  check(["add", "reschedule"].includes(command) && approval === "--approved" && args.length === 4,
    'Expected add|reschedule <slug> "YYYY-MM-DD HH:mm" --approved');
  const publishAt = timestamp(local, now);
  if (command === "add") {
    const tracked = execFileSync("git", ["ls-files", "--", "content/articles/" + slug + ".mdx"], { cwd: web });
    check(!tracked.length, "Only new, untracked drafts can be scheduled");
    const source = readFileSync(article(slug), "utf8");
    parseDraft(source, slug);
    save(source, publishAt);
    unlinkSync(article(slug));
  } else {
    save(read(digest(slug)).source, publishAt, true);
  }
  return ["Local queue only: " + slug + " at " + local + " IST"];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = schedule(process.argv.slice(2));
    if (result.length) console.log(result.join("\n"));
    else if (process.argv[2] === "list") console.log("No scheduled articles.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
