import test from "node:test";
import assert from "node:assert/strict";
import { cityEditorialMetadata, cityTravelSource } from "../data/city-editorial.ts";
import { getCitySeoContent } from "../data/city-seo-content.ts";

const original = Object.freeze({
  slug: "taipei",
  seo_title: "台北外約及定點服務｜全套排毒服務",
  seo_description: "台北外約怕踩雷？來這就對了！堅持真人實照、口碑嚴選，所見即所得。預約全程保密，價格公開無隱藏消費，看滿意再決定！現在聯繫立享新客首約優惠，全台定點與外約隨時為您服務。",
});

test("only replace exact legacy Taipei text, leaving either later CMS field alone", () => {
  const clean = cityEditorialMetadata(original);
  assert.match(clean.title, /行政區、交通與費用確認/);
  assert.match(clean.description, /中山與信義區/);
  assert.deepEqual(cityEditorialMetadata({ ...original, seo_title: "新標題" }), { ...clean, title: "新標題" });
  assert.deepEqual(cityEditorialMetadata({ ...original, seo_description: "新描述" }), { ...clean, description: "新描述" });
  assert.deepEqual(cityEditorialMetadata({ ...original, slug: "new-taipei" }), { title: original.seo_title, description: original.seo_description });
  assert.deepEqual(cityEditorialMetadata({ slug: "taipei", seo_title: null, seo_description: null }), { title: null, description: null });
});

test("city travel references distinguish bus and island routes from rail", () => {
  assert.equal(new URL(cityTravelSource("penghu").url).hostname, "www.mkport.gov.tw");
  assert.equal(new URL(cityTravelSource("nantou").url).hostname, "www.taiwanbus.tw");
  assert.equal(new URL(cityTravelSource("hualien").url).hostname, "www.railway.gov.tw");
});

test("each city includes a distinct itinerary example grounded in local places", () => {
  const places = {
    taipei: "信義區", "new-taipei": "板橋", keelung: "七堵", taoyuan: "青埔", hsinchu: "竹北",
    miaoli: "頭份", taichung: "北屯", changhua: "花壇", nantou: "草屯", yunlin: "西螺",
    chiayi: "民雄", tainan: "永康", kaohsiung: "左營", pingtung: "東港",
    yilan: "羅東", hualien: "吉安", taitung: "知本", penghu: "馬公",
  };
  const examples = Object.entries(places).map(([slug, place]) => {
    const { timing } = getCitySeoContent(slug, "");
    assert.ok(timing.includes(place), slug);
    return timing;
  });
  assert.equal(new Set(examples).size, 18);
});
