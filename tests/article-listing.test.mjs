import assert from "node:assert/strict";
import test from "node:test";
import { articleListing } from "../lib/article-recommendations.ts";

const cards = Array.from({ length: 20 }, (_, i) => ({ slug: "guide-" + i, title: "指南 " + i }));

test("the article center keeps every public article in catalogue order", () => {
  assert.deepEqual(articleListing(cards, false), { heading: "全部文章", displayed: cards });
});

test("an unconfigured featured view shows up to three home picks, not a popularity ranking", () => {
  for (const n of [1, 2, 3, 20]) {
    const available = cards.slice(0, n);
    assert.deepEqual(articleListing(available, true), { heading: "首頁選讀", displayed: available.slice(0, 3) });
  }
  assert.deepEqual(articleListing([], true).displayed, []);
});

test("hidden, inaccessible or unsafe articles cannot prevent the fallback or leak into the list", () => {
  const hidden = { slug: "hidden", title: "隱藏", is_featured: true, category_id: "hidden", article_categories: null };
  const available = [hidden, { ...hidden, article_categories: { published: false } }, { slug: "../admin", title: "其他" }, cards[0], ...cards];
  assert.deepEqual(articleListing(available, true).displayed, cards.slice(0, 3));
  assert.deepEqual(articleListing(available, false).displayed, cards);
});

test("all explicit picks take precedence in stable editorial order without changing the source", () => {
  const picks = [2, 1, 3, 1].map((featured_order, i) => ({ ...cards[i], is_featured: true, featured_order }));
  const input = Object.freeze([cards[5], ...picks]);
  assert.deepEqual(articleListing(input, true), { heading: "熱門文章", displayed: [picks[1], picks[3], picks[0], picks[2]] });
  assert.deepEqual(articleListing([cards[5], picks[0]], true).displayed, [picks[0]]);
});
