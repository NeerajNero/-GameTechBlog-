import test from "node:test";
import { createHash, randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import matter from "gray-matter";
import { schedule } from "./schedule.mjs";

const date = "2030-01-01 00:10";
const due = Date.parse("2029-12-31T18:40:00Z");
function setup(t) {
  const root = mkdtempSync(join(tmpdir(), "gtg-schedule-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const web = join(root, "apps/web");
  const path = slug => join(web, "content/articles", slug + ".mdx");
  const entry = slug => join(root, "scheduled-articles", createHash("sha256").update(slug).digest("hex") + ".json");
  const original = process.env.ARTICLE_SCHEDULE_KEY;
  process.env.ARTICLE_SCHEDULE_KEY = randomBytes(32).toString("hex");
  t.after(() => {
    if (original === undefined) delete process.env.ARTICLE_SCHEDULE_KEY;
    else process.env.ARTICLE_SCHEDULE_KEY = original;
  });
  mkdirSync(join(web, "content/articles"), { recursive: true });
  execFileSync("git", ["init", "-q"], { cwd: root });
  function draft(slug) {
    const source = matter.stringify("Reviewed body", {
      title: "Review", slug, draft: true, featured: false, tags: ["PC"],
      description: "Details", author: "Neeraj Sharma", category: "Opinion",
      seoTitle: "Review", seoDescription: "A detailed review",
      coverImage: "https://res.cloudinary.com/example/test.webp",
      coverImageAlt: "Sample", coverImageCredit: "Sample"
    });
    writeFileSync(path(slug), source);
    return source;
  }
  const run = (...args) => schedule(args, web, due - 60000);
  const add = slug => run("add", slug, date, "--approved");
  return { draft, path, entry, run, add, web };
}

test("explicit approval, strict IST and reversible scheduling", t => {
  const { draft, path, entry, run, add } = setup(t);
  const source = draft("story");
  assert.throws(() => run("add", "story", date), /approved/);
  assert.throws(() => run("add", "../story", date, "--approved"), /slug/);
  assert.throws(() => run("add", "story", "2030-02-30 13:00", "--approved"), /valid/);
  assert.throws(() => run("add", "story", "2029-01-01 10:00", "--approved"), /future/);
  add("story");
  assert.equal(existsSync(path("story")), false);
  assert.deepEqual(run("list"), [date + " IST  story"]);
  run("reschedule", "story", "2030-01-03 18:10", "--approved");
  assert.deepEqual(run("list"), ["2030-01-03 18:10 IST  story"]);
  run("cancel", "story");
  assert.equal(readFileSync(path("story"), "utf8"), source);
  assert.equal(existsSync(entry("story")), false);
});

test("edited content and duplicate slugs fail closed", t => {
  const { draft, entry, run, add } = setup(t);
  draft("story");
  add("story");
  draft("story");
  assert.throws(() => add("story"), /EEXIST/);
  assert.throws(() => run("cancel", "story"), /EEXIST/);
  const file = entry("story");
  const encrypted = readFileSync(file, "utf8");
  assert.doesNotMatch(encrypted, /Reviewed body|story|Neeraj/);
  writeFileSync(file, encrypted.replace("2029-12-31", "2029-12-30"));
  assert.throws(() => run("due"), /approval/);
});

test("due batch, collision, retry and timestamp across IST midnight", t => {
  const { draft, path, run, add, web } = setup(t);
  for (const slug of ["a", "b", "later"]) {
    draft(slug);
    add(slug);
  }
  run("reschedule", "later", "2030-01-02 10:00", "--approved");
  assert.deepEqual(run("due"), []);
  assert.deepEqual(schedule(["due"], web, due), ["a", "b"]);
  const env = { GITHUB_ACTIONS: process.env.GITHUB_ACTIONS, RUNNER_ENVIRONMENT: process.env.RUNNER_ENVIRONMENT };
  t.after(() => {
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  process.env.GITHUB_ACTIONS = "true";
  process.env.RUNNER_ENVIRONMENT = "github-hosted";
  const release = () => schedule(["release"], web, due + 1);
  draft("b");
  assert.throws(release, /conflict/);
  assert.equal(existsSync(path("a")), false);
  rmSync(path("b"));
  assert.deepEqual(release(), ["a", "b"]);
  assert.deepEqual(release(), []);
  assert.equal(existsSync(path("later")), false);
  const { data, content } = matter(readFileSync(path("a"), "utf8"));
  assert.equal(data.draft, false);
  assert.equal(data.publishedAt, new Date(due).toISOString());
  assert.equal(data.updatedAt, data.publishedAt);
  assert.equal(content.trim(), "Reviewed body");
});
