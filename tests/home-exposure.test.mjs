import test from "node:test";
import assert from "node:assert/strict";
import { homeCopy, homePaymentNote } from "../lib/home-editorial.ts";

test("only known legacy defaults receive editorial updates", () => {
  assert.equal(homeCopy("heading", " 最懂寧的心｜全台外送茶｜定點服務 "), "全台外送茶與定點茶指南");
  assert.match(homeCopy("title", "寧兒外送茶｜定點外約  外送茶 泰國洗"), /費用核對/);
  for (const field of ["title", "heading", "intro", "summary", "introTitle", "galleryTitle", "galleryIntro"]) {
    assert.equal(homeCopy(field, "  新版自訂文字  "), "  新版自訂文字  ");
  }
  assert.equal(homePaymentNote("自訂付款提示"), "自訂付款提示");
  assert.match(homePaymentNote("不用買點數卡、絕非詐騙，一律見面滿意才付現。立即加line詢問：TEST"), /停止付款.*TEST$/);
});
