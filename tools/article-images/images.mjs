import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary";

sharp.cache(false); // Release Windows file handles between edits.
const webRoot = fileURLToPath(new URL("../../apps/web/", import.meta.url));
const matter = createRequire(join(webRoot, "package.json"))("gray-matter");
const cloud = "dmnkwzic2";
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const valid = text => typeof text === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(text);
function requireThat(ok, message) {
  if (!ok) throw new Error(message);
}
function save(file, content) {
  const temp = file + "." + randomUUID();
  writeFileSync(temp, content, { flag: "wx" });
  renameSync(temp, file);
}

export function inbox(slug, root = "E:/my-blog/ArticleImages", web = webRoot) {
  requireThat(valid(slug), "Use a lowercase article slug.");
  const original = join(root, "inbox", slug);
  const processed = join(root, "processed", slug);
  const prefix = "/images/article-preview/" + slug + "/";
  const preview = join(web, "public", prefix);
  const draft = join(web, "content/articles", slug + ".mdx");

  function list() {
    mkdirSync(original, { recursive: true });
    return readdirSync(original, { withFileTypes: true })
      .filter(f => f.isFile() && /\.(png|jpe?g|webp|avif)$/i.test(f.name)).map(f => f.name);
  }

  async function prepare(name, label) {
    requireThat(valid(label) && list().includes(name), "Select an inbox image and a descriptive lowercase label.");
    const image = sharp(join(original, name), { limitInputPixels: 80000000 });
    const meta = await image.metadata();
    requireThat(["jpeg","png","webp","heif"].includes(meta.format) && (meta.pages ?? 1) === 1, "Select a single still image.");
    const bytes = await image.rotate().resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86 }).toBuffer();
    const file = label + "-" + hash(bytes).slice(0, 16) + ".webp";
    for (const folder of [processed, preview]) {
      mkdirSync(folder, { recursive: true });
      save(join(folder, file), bytes);
    }
    return prefix + file;
  }

  function review() {
    const source = readFileSync(draft, "utf8");
    const { data, content } = matter(source);
    requireThat(data.slug === slug && data.draft === true, "Only matching local drafts can be edited.");
    const refs = new Set();
    const add = (src, alt, credit) => {
      if (!src?.startsWith(prefix)) return;
      const file = src.slice(prefix.length);
      requireThat(/^[a-z0-9-]+-[0-9a-f]{16}\.webp$/.test(file) && alt?.trim() && credit?.trim(),
        "Check the preview path, alt text and credit.");
      refs.add(src);
    };
    add(data.coverImage, data.coverImageAlt, data.coverImageCredit);
    for (const [tag] of content.matchAll(/<ArticleImage\b[^>]*>/g)) {
      const attr = key => tag.match(new RegExp("\\b" + key + "\\s*=\\s*([\"'])(.*?)\\1", "s"))?.[2];
      add(attr("src"), attr("alt"), attr("credit"));
    }
    requireThat(refs.size, "No prepared images in this draft.");
    let remaining = source;
    const images = [...refs].map(src => {
      remaining = remaining.replaceAll(src, "");
      const file = basename(src);
      const bytes = readFileSync(join(processed, file));
      const digest = hash(bytes);
      requireThat(file.endsWith("-" + digest.slice(0, 16) + ".webp") &&
        hash(readFileSync(join(preview, file))) === digest, "Image changed. Prepare and review again.");
      return { src, digest, bytes };
    });
    requireThat(!remaining.includes("/images/article-preview/"), "Resolve unsupported preview references.");
    return { source, images, approval: hash(source + images.map(i => i.digest).join()) };
  }

  async function upload(approval, send, selectedFile) {
    const { source, images, approval: expected } = review();
    requireThat(approval === expected, "Review the current draft and obtain upload approval.");
    let result = source;
    const selected = selectedFile ? images.filter(i => basename(i.src) === selectedFile) : images;
    requireThat(selected.length, "Selected image is not in the reviewed draft.");
    for (const { src, digest, bytes } of selected) {
      const id = "gaming-tech-blog/articles/" + slug + "/" + digest;
      const cache = join(processed, digest + ".url");
      const url = existsSync(cache) ? readFileSync(cache, "utf8") : await send(bytes, id);
      const base = "https://res.cloudinary.com/" + cloud + "/image/upload/";
      requireThat(typeof url === "string" && url.startsWith(base) &&
        /^(v\d+\/)?$/.test(url.slice(base.length, -id.length - 5)) && url.endsWith("/" + id + ".webp"),
        "Unexpected Cloudinary delivery URL.");
      save(cache, url);
      result = result.replaceAll(src, url);
    }
    requireThat(readFileSync(draft, "utf8") === source, "Draft changed during upload. Review again.");
    save(draft, result);
    return "Updated draft only. Verify the final preview before scheduling.";
  }
  return { list, prepare, review, upload };
}

async function main() {
  const [command, slug, arg, label] = process.argv.slice(2);
  if (command === "check" || command === "upload") {
    const { api_key, api_secret } = JSON.parse(readFileSync(0, "utf8"));
    requireThat(api_key && api_secret, "Missing credentials.");
    cloudinary.config({ cloud_name: cloud, api_key, api_secret, secure: true, signature_algorithm: "sha256" });
    if (command === "check") {
      await cloudinary.api.ping().catch(() => { throw new Error("Cloudinary authentication or connection failed."); });
      return "Cloudinary connection verified.";
    }
    return inbox(slug).upload(arg, async (bytes, public_id) => {
      const fields = { public_id, asset_folder: "gaming-tech-blog/articles",
        overwrite: "false", timestamp: String(Math.floor(Date.now() / 1000)) };
      const form = new FormData();
      for (const [name, value] of Object.entries(fields)) form.set(name, value);
      form.set("signature", cloudinary.utils.api_sign_request(fields, api_secret, "sha256"));
      form.set("api_key", api_key);
      form.set("file", new Blob([bytes], { type: "image/webp" }), "photo.webp");
      const response = await fetch("https://api.cloudinary.com/v1_1/" + cloud + "/image/upload", {
        method: "POST", body: form, redirect: "error", signal: AbortSignal.timeout(60000)
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        const message = result?.error?.message || "Non-JSON response";
        const reason = message.replaceAll(api_secret, "[hidden]").replaceAll(api_key, "[hidden]")
          .replace(/[a-zA-Z0-9_-]{16,}/g, "[hidden]").slice(0, 180);
        throw new Error("Cloudinary upload failed (" + response.status + "): " + reason);
      }
      return result?.secure_url;
    }, label);
  }
  const folder = inbox(slug);
  if (command === "list") return folder.list();
  if (command === "prepare") return folder.prepare(arg, label);
  if (command === "review") {
    const { images, approval } = folder.review();
    return { files: images.map(image => image.src), approval };
  }
  throw new Error("Use list, prepare or review with a slug.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(console.log).catch(error => { console.error(error.message); process.exitCode = 1; });
}
