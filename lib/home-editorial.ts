// Migrate the old defaults only on public pages. An editor's subsequent
// custom title or paragraph must take precedence, independently per field.
const replacements = {
  title: ["寧兒外送茶｜定點外約 外送茶 泰國洗", "寧兒外送茶｜全台定點茶、費用核對與預約安全指南"],
  heading: ["最懂寧的心｜全台外送茶｜定點服務", "全台外送茶與定點茶指南"],
  summary: [
    "全台最齊全的定點外約全套服務，保證隱私安全。 現金付費、絕非點數詐騙。",
    "先查所在縣市，比較兩種安排方式。詢問費用時，別忘了確認交通費是否已經算進總額。",
  ],
  introTitle: ["全台外約服務｜定點服務", "先選地區，再核對費用"],
  intro: [
    "本站提供高品質的外送茶、隱密安全的定點茶，所有茶款皆經嚴格把關，並落實最高規格的隱私防護。",
    "只知道車站名稱，還不確定在哪個區？從縣市對照表找到城市，先核對行政區、站名與出口，不必一開始就傳住址。",
  ],
  galleryTitle: ["隨時隨地外送茶服務｜安全隱私定點茶", "外送茶與定點茶，地點怎麼確認？"],
  galleryIntro: [
    "不論是飯店、汽車旅館或商旅，我們將全省快速為您送達。嚴選專車接送，確保妹妹準時、安全、保密到場。",
    "定點通常先有約定的地點，外送則要另確認可到的範圍。照片無法說明當天的時間、地點或費用，請以雙方確認的內容為準。",
  ],
} as const;

export function homeCopy(field: keyof typeof replacements, saved: string) {
  const [original, revised] = replacements[field];
  return saved.trim().replace(/\s+/g, " ") === original ? revised : saved;
}

export function homePaymentNote(saved: string) {
  return saved.replace(/^不用買點數卡、絕非詐騙，一律見面滿意才付現。(?=立即加line詢問：)/,
    "若對方臨時要求先買點數卡，請先停止付款，改從原本的聯絡管道查證。");
}
