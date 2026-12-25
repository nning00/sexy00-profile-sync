import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { serveUrlSet, sitemapIndexResponse, sitemapSiteUrl } from "../lib/sitemap-xml.ts";
import { legacyIconDestination } from "../lib/legacy-icon-path.ts";

test("the index lists two root-level sets; previously submitted endpoints are retained", async () => {
  const paths = ["/sitemap-editorial.xml", "/sitemap-profiles.xml"];
  const source = readFileSync("app/sitemap.xml/route.ts", "utf8");
  assert.deepEqual([...source.matchAll(/"(\/[^"]+\.xml)"/g)].map(m => m[1]), paths);
  const r = sitemapIndexResponse(paths);
  assert.match(r.headers.get("Content-Type"), /^application\/xml/);
  assert.deepEqual([...((await r.text()).matchAll(/<loc>(.*?)<\/loc>/g))].map(m=>m[1]), paths.map(p=>sitemapSiteUrl+p));
  for (const kind of ["core", "articles", "profiles"]) {
    assert.match(readFileSync("app/sitemaps/" + kind + ".xml/route.ts", "utf8"), /serveUrlSet/);
  }
});

test("failed or empty catalogues are not cached as removals, examples or partial XML", async () => {
  for (const load of [async () => [], async () => { throw Error("private error"); }]) {
    const r = await serveUrlSet(load);
    assert.equal(r.status, 503);
    assert.equal(r.headers.get("Cache-Control"), "no-store");
    assert.equal(r.headers.get("Retry-After"), "300");
    assert.doesNotMatch(await r.text(), /private|example|<url>/);
  }
  const url = sitemapSiteUrl + "/articles/guide";
  const r = await serveUrlSet(async () => [{ url }, { url, lastModified: "invalid" }]);
  const body = await r.text();
  assert.equal(r.status, 200);
  assert.equal(body.split("<loc>").length, 2);
  assert.ok(body.includes("<loc>" + url + "</loc>"));
  assert.ok(!body.includes("<lastmod>"));
});

test("historical streamed-icon paths only redirect to their own public URL", () => {
  const original = "/guides/delivery-tea-guide";
  for (const method of ["GET","HEAD"]) {
    assert.equal(legacyIconDestination(original+":44ay96", method), original);
    assert.equal(legacyIconDestination(original+"%3a44ay96", method), original);
    assert.equal(legacyIconDestination("/regions/north/overview:h7d3ni", method), "/regions/north");
    assert.equal(legacyIconDestination("/:8d6dt3", method), "/");
  }
  for (const path of [original,original+":unknown","/api/media:44ay96","/admin:44ay96","/profiles/source-123:44ay96","//example.net:44ay96"]) {
    assert.equal(legacyIconDestination(path,"GET"),undefined);
  }
  assert.equal(legacyIconDestination(original+":44ay96","POST"),undefined);
});
