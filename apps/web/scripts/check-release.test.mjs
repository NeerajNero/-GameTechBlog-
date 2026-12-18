import test from "node:test";
import assert from "node:assert/strict";
import { verifyRelease } from "./check-release.mjs";

test("release requires direct 200s, sitemap, listing and canonical for every slug", async () => {
  const origin = "https://www.gametechguides.com";
  const pages = {
    "/sitemap.xml": "<loc>" + origin + "/articles/story</loc>",
    "/articles": '<a href="/articles/story">',
    "/articles/story": '<link rel="canonical" href="' + origin + '/articles/story">'
  };
  const request = async (url, options) => {
    assert.equal(new URL(url).origin, origin);
    assert.equal(options.redirect, "error");
    return new Response(pages[new URL(url).pathname]);
  };
  await verifyRelease(["story"], request);
  await assert.rejects(verifyRelease(["story", "missing"], request), /sitemap/);
  for (const path of Object.keys(pages)) {
    const content = pages[path];
    pages[path] = "";
    await assert.rejects(verifyRelease(["story"], request), /sitemap|listing|canonical/);
    pages[path] = content;
  }
  for (const status of [307, 308, 404, 500]) {
    await assert.rejects(verifyRelease(["story"], async () => new Response("", { status })), /returned/);
  }
});
