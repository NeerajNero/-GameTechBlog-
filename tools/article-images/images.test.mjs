import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { inbox } from "./images.mjs";

test("prepare, review, fail safely and upload approved images only", async t => {
  const dir = mkdtempSync(join(tmpdir(), "gtg-inbox-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const folder = inbox("example", dir, dir);
  assert.throws(() => inbox("../example", dir, dir));
  assert.deepEqual(folder.list(), []);
  const file = join(dir, "inbox/example/My Photo.jpg");
  await sharp({ create: { width: 2200, height: 1100, channels: 3, background: "red" } })
    .withMetadata().jpeg().toFile(file);
  const before = readFileSync(file);
  await assert.rejects(folder.prepare("../My Photo.jpg", "desk"));
  const cover = await folder.prepare("My Photo.jpg", "desk");
  const inline = await folder.prepare("My Photo.jpg", "setup");
  const meta = await sharp(join(dir, "public", cover)).metadata();
  assert.equal(meta.width, 1920);
  assert.equal(meta.format, "webp");
  assert.equal(meta.exif, undefined);
  assert.deepEqual(readFileSync(file), before);
  mkdirSync(join(dir, "content/articles"), { recursive: true });
  const draft = join(dir, "content/articles/example.mdx");
  const body = ['---','slug: example','draft: true','coverImage: "' + cover + '"',
    'coverImageAlt: Desk','coverImageCredit: Neeraj Sharma','---',
    '<ArticleImage src="' + inline + '" alt="Setup" credit="Neeraj Sharma" caption="Desk" />'].join("\n");
  writeFileSync(draft, body);
  const { approval } = folder.review();
  assert.equal(folder.review().images.length, 2);
  writeFileSync(draft, body + " changed");
  await assert.rejects(folder.upload(approval, assert.fail), /approval/);
  writeFileSync(draft, body);
  await assert.rejects(folder.upload(approval, () => "https://example.org/no"), /Unexpected/);
  assert.equal(readFileSync(draft, "utf8"), body);
  await assert.rejects(folder.upload(approval, assert.fail, "missing.webp"), /Selected image/);
  await folder.upload(approval, (_, id) => "https://res.cloudinary.com/dmnkwzic2/image/upload/v123/" + id + ".webp", cover.split("/").pop());
  assert.deepEqual(folder.review().images.map(i => i.src), [inline]);
  writeFileSync(draft, body);
  let count = 0;
  await folder.upload(approval, (_, id) => {
    count++;
    return "https://res.cloudinary.com/dmnkwzic2/image/upload/v123/" + id + ".webp";
  });
  assert.equal(count, 0); // The selected cover already cached these identical bytes.
  const final = readFileSync(draft, "utf8");
  assert.doesNotMatch(final, /article-preview/);
  assert.equal(final.match(/res\.cloudinary\.com/g).length, 2);
  assert.match(final, /draft: true/);
  writeFileSync(draft, body.replace("draft: true", "draft: false"));
  assert.throws(() => folder.review(), /drafts/);
});
