import { test } from "node:test";
import assert from "node:assert/strict";
import { guideByArticle, referenceUrl, safetyShortcuts } from "../data/article-editorial.ts";
import { publicCards } from "../lib/article-recommendations.ts";

test("the published Wi-Fi, QR and notification citations resolve by full reference, not ordinal", () => {
  const wifi = "FTC：Are Public Wi-Fi Networks Safe? What You Need To Know（官方網站：consumer.ftc.gov）。";
  const expected = [
    ["[資料1] " + wifi, "consumer.ftc.gov/articles/are-public-wi-fi-networks-safe-what-you-need-know"],
    ["[資料2] National Cybersecurity Alliance：Public Computers and Public Wi-Fi: How to Stay Safe Out and About（官方網站：www.staysafeonline.org）。", "www.staysafeonline.org/articles/public-computers-and-public-wi-fi-how-to-stay-safe-out-and-about"],
    ["[資料1] FTC：Scammers hide harmful links in QR codes to steal your information（官方網站：consumer.ftc.gov）。", "consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information"],
    ["[資料2] " + wifi, "consumer.ftc.gov/articles/are-public-wi-fi-networks-safe-what-you-need-know"],
    ["[資料1] Apple 支援：更改 iPhone 上的通知設定（官方網站：support.apple.com）。", "support.apple.com/zh-tw/guide/iphone/-iph7c3d96bab/ios"],
    ["[資料2] Google Android 說明：控管 Android 裝置上的通知（官方網站：support.google.com，文件編號 9079661）。", "support.google.com/android/answer/9079661?hl=zh-Hant"],
  ];
  for (const [reference, url] of expected) {
    assert.equal(referenceUrl(reference + "\r"), "https://" + url);
    assert.equal(referenceUrl(reference + "修訂版"), undefined);
  }
  assert.equal(referenceUrl("詳見 [資料2] " + wifi), undefined);
  assert.equal(referenceUrl("[資料1] https://example.org/"), undefined);
});

test("safety shortcuts use the public category cards in scenario order and omit unavailable articles", () => {
  const available = [
    { slug: "safety-and-privacy-guide", title: "個資" },
    { slug: "suspicious-link-first-response", title: "連結", category_id: "a", article_categories: null },
    { slug: "booking-privacy-payment-safety-checklist", title: "付款" },
  ];
  assert.deepEqual(safetyShortcuts(publicCards(available)).map((item) => item.title), ["付款前", "已提供資料"]);
  assert.deepEqual(safetyShortcuts([]), []);
});

test("editorial guide links stay relevant to the article", () => {
  assert.equal(guideByArticle.get("service-quote-total-checklist")?.href, "/guides/delivery-tea-guide");
  assert.equal(guideByArticle.get("booking-time-location-communication-guide")?.href, "/guides/fixed-location-guide");
  assert.equal(guideByArticle.get("booking-privacy-payment-safety-checklist")?.href, "/guides/booking-safety-guide");
  assert.equal(guideByArticle.get("safe-meeting-guide")?.href, "/guides/fixed-location-guide");
  assert.equal(guideByArticle.get("appointment-change-message-templates")?.href, "/guides/delivery-tea-guide");
  assert.equal(guideByArticle.get("safety-and-privacy-guide")?.href, "/guides/booking-safety-guide");
  assert.equal(guideByArticle.has("public-wifi-safety-checklist"), false);
});
