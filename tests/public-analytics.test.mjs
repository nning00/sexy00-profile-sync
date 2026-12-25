import test from "node:test";
import assert from "node:assert/strict";
import { createPublicAnalytics, publicPagePath } from "../lib/public-analytics.ts";

const origin = "https://sexy00.cc";

test("exclude private paths and keep only the public featured filter", () => {
  for (const path of ["/admin", "/admin/login", "/admin/profiles/edit", "/api/media", "/%61dmin", "/unknown"]) {
    assert.equal(publicPagePath(path, "featured"), null);
  }
  for (const path of ["/", "/articles", "/articles/category/safety-guide", "/regions/north", "/regions/north/taipei", "/profiles/source-123", "/guides", "/services/info", "/privacy", "/terms"]) {
    assert.equal(publicPagePath(path, "private-query"), path);
  }
  assert.equal(publicPagePath("/articles", "featured"), "/articles?view=featured");
  assert.equal(publicPagePath("/articles", "featured&private-query"), "/articles");
});

test("config precedes the first view; route re-renders do not double count or leak referrer data", () => {
  const calls = [];
  const analytics = createPublicAnalytics("G-TEST", (...args) => calls.push(args));
  const view = (path) => analytics.view(path, origin, "文章", "https://www.google.com/search?q=secret");
  view("/articles");
  view("/articles");
  view("/articles?view=featured");
  analytics.leave();
  analytics.lineClick("https://line.me/secret");
  view("/articles?view=featured");
  assert.deepEqual(calls.map(([name]) => name), ["js", "set", "config", "event", "set", "event", "set", "event"]);
  assert.deepEqual(calls[2], ["config", "G-TEST", { send_page_view: false }]);
  assert.deepEqual(calls.filter(([, name]) => name === "page_view").map(([, , page]) => page.page_referrer),
    ["https://www.google.com/", origin + "/articles", ""]);
  assert.doesNotMatch(JSON.stringify(calls), /secret/);
});

test("LINE clicks require exact HTTPS hosts and never include full links or private paths", () => {
  const calls = [];
  const analytics = createPublicAnalytics("G-TEST", (...args) => calls.push(args));
  analytics.view("/", origin, "首頁", origin + "/admin/users?token=secret");
  for (const href of ["http://line.me", "https://line.me.example.org", "https://example.org/line.me", "https://user@lin.ee", "https://lin.ee:8080", "invalid", "javascript:void(0)"]) {
    analytics.lineClick(href);
  }
  analytics.lineClick("https://line.me/R/ti/p/secret");
  analytics.lineClick("https://lin.ee/secret?token=secret");
  const clicks = calls.filter(([, name]) => name === "line_click");
  assert.deepEqual(clicks.map(([, , event]) => event.link_domain), ["line.me", "lin.ee"]);
  assert.doesNotMatch(JSON.stringify(calls), /admin|secret|link_url|link_text/);
});
