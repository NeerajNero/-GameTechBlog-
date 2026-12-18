import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const site = "https://www.gametechguides.com";

export async function verifyRelease(slugs, request = fetch) {
  assert(slugs.length && slugs.every(slug => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)), "Expected article slugs");
  async function get(path) {
    const response = await request(site + path, { redirect: "error", signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, path + " returned " + response.status);
    return response.text();
  }

  const [map, index] = await Promise.all([get("/sitemap.xml"), get("/articles")]);
  for (const slug of slugs) {
    const path = "/articles/" + slug;
    assert(map.includes("<loc>" + site + path + "</loc>"), "Missing sitemap URL for " + slug);
    assert(index.includes('href="' + path + '"'), "Missing article listing for " + slug);
    const html = await get(path);
    assert(html.includes('rel="canonical" href="' + site + path + '"'), "Wrong canonical for " + slug);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await verifyRelease(process.argv.slice(2));
}
