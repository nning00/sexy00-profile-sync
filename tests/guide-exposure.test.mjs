import assert from "node:assert/strict";
import test from "node:test";
import { findSeoGuide, guideIndexModified, seoGuides } from "../data/seo-guides.ts";

test("the directory retains the four canonical guides and independent card summaries", () => {
  assert.deepEqual(seoGuides.map(({ slug }) => slug), [
    "delivery-tea-guide", "fixed-location-guide", "booking-safety-guide", "taiwan-region-directory",
  ]);
  assert.equal(new Set(seoGuides.map(({ teaser }) => teaser)).size, seoGuides.length);
  assert.equal(findSeoGuide("missing"), null);
  for (const guide of seoGuides) {
    assert.notEqual(guide.teaser, guide.description);
    assert.ok(guide.teaser.trim());
    assert.equal(findSeoGuide(guide.slug), guide);
  }
});

test("each guide has a dated revision and contextual, attributable HTTPS sources", () => {
  for (const date of [guideIndexModified, ...seoGuides.map(({ dateModified }) => dateModified)]) {
    assert.match(date, /\+08:00$/);
    assert.ok(Number.isFinite(Date.parse(date)));
  }
  for (const { sections } of seoGuides) {
    const sources = sections.flatMap(({ source }) => source ? [source] : []);
    assert.ok(sources.length > 0);
    for (const { href, label } of sources) {
      const url = new URL(href);
      assert.equal(url.protocol, "https:");
      assert.match(url.hostname, /^(?:(?:www|police|165)\.npa\.gov\.tw|web\.metro\.taipei|www\.thsrc\.com\.tw|tip\.railway\.gov\.tw)$/);
      assert.ok(label.trim());
    }
  }
});

test("workflow steps, illustrated prices, risk examples and location comparisons remain distinct", () => {
  const [delivery, fixed, safety] = seoGuides;
  assert.equal(delivery.sections[0].steps.length, 4);
  const quote = delivery.sections.find(({ table }) => table).table;
  assert.match(quote.caption, /假設/);
  assert.ok(quote.rows.some(([label, amount]) => label === "已知小計" && amount === "1,200 元"));
  assert.deepEqual(fixed.sections[0].table.headers.slice(1), ["定點茶", "外送茶"]);
  assert.equal(safety.sections.find(({ table }) => table).table.rows.length, 3);
});

test("guide summaries answer distinct questions and the directory includes a usable rail timetable", () => {
  const [delivery, fixed, , directory] = seoGuides;
  assert.equal(new Set(seoGuides.map(({ description }) => description)).size, seoGuides.length);
  assert.match(delivery.description, /變更條件/);
  assert.match(fixed.description, /定點茶.*意思.*地點/);
  assert.match(directory.description, /基隆.*北部.*雲林.*中部.*嘉義.*屏東.*南部/);
  const transfer = directory.sections.find(({ source }) => source?.href === "https://tip.railway.gov.tw/tra-tip-web/tip/tip001/tip112/querybytime");
  assert.ok(transfer);
  assert.match(transfer.paragraphs.join(""), /新烏日.*臺中/);
  assert.ok(seoGuides.every(({ dateModified }) => Date.parse(guideIndexModified) >= Date.parse(dateModified)));
});
