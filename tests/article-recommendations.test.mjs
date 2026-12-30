import assert from "node:assert/strict";
import test from "node:test";
import { articleRecommendations, cityRecommendations, publicCards } from "../lib/article-recommendations.ts";

const card = (slug, title, category = null) => ({ slug, title, category });
const source = card("first", "如何保護個資？", "安全");
const old = card("old", "傳截圖如何保護隱私？");
const filler = Array.from({ length: 10 }, (_, i) => card("card-" + i, "入門 " + i));
const hidden = { ...card("hidden", "個資"), article_categories: { slug: "hidden", published: false } };

test("an inaccessible category is not mistaken for an uncategorised legacy card", () => {
  const masked = { ...hidden, category_id: "nonpublic", article_categories: null };
  const visible = { ...old, category_id: "open", article_categories: { slug: "public", published: true } };
  assert.deepEqual(publicCards([source, masked, visible, hidden]), [source, visible]);
});

test("recommendations scan beyond the first eight cards without mutating the catalogue", () => {
  const cards = Object.freeze([source, ...filler, old, old, card("safe", "新手", "安全")]);
  const { relatedArticles } = articleRecommendations(cards, source, []);
  assert.deepEqual(relatedArticles.map((item) => item.slug), ["old", "safe", "card-0"]);
});

test("only active URLs, no self, hidden categories, unsafe slugs, or repeats across sections", () => {
  const curated = ["first", "missing", "hidden", "old", "old", "../admin"].map((slug) => ({ href: "/articles/" + slug, label: slug }));
  const cards = [source, hidden, old, old, card("../admin", "個資"), filler[0], filler[0]];
  const { contextualLinks, relatedArticles } = articleRecommendations(cards, source, curated);
  assert.deepEqual(contextualLinks.map((item) => item.label), ["old"]);
  assert.deepEqual(relatedArticles, [filler[0]]);
  assert.deepEqual(articleRecommendations([], source, curated), { contextualLinks: [], relatedArticles: [] });
});

test("city recommendations prioritize local titles across the catalogue and diversify topics", () => {
  const local = card("local", "臺中車站轉乘");
  const cards = [...filler, old, hidden, local, local, card("fees", "車資"), card("risk", "防詐")];
  const picks = cityRecommendations(cards, "台中");
  assert.deepEqual(picks.map((item) => item.slug), ["local", "risk", "old", "fees"]);
  assert.deepEqual(cityRecommendations(cards, "台中"), picks);
  assert.deepEqual(cityRecommendations([old, hidden, old], "台北"), [old]);
  assert.deepEqual(cityRecommendations([], "台北"), []);
});

test("the image privacy link follows publication and category visibility without duplicating a card", () => {
  const help = card("intimate-image-threat-help-taiwan", "影像遭到威脅");
  const photo = card("photo-sharing-privacy-checklist", "照片分享檢查");
  const curated = [{ href: "/articles/" + photo.slug, label: "照片定位" }];
  assert.deepEqual(articleRecommendations([help, photo], help, curated), { contextualLinks: curated, relatedArticles: [] });
  const masked = { ...photo, category_id: "hidden", article_categories: null };
  for (const cards of [[help], [help, masked]]) {
    assert.deepEqual(articleRecommendations(cards, help, curated), { contextualLinks: [], relatedArticles: [] });
  }
});
