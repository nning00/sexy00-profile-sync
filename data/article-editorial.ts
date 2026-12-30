// Match a complete bibliography entry, never redirect a changed citation by its number alone.
const sourceUrls = new Map([
  ["FTC：Are Public Wi-Fi Networks Safe? What You Need To Know（官方網站：consumer.ftc.gov）。",
    "https://consumer.ftc.gov/articles/are-public-wi-fi-networks-safe-what-you-need-know"],
  ["FTC：Scammers hide harmful links in QR codes to steal your information（官方網站：consumer.ftc.gov）。",
    "https://consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information"],
  ["National Cybersecurity Alliance：Public Computers and Public Wi-Fi: How to Stay Safe Out and About（官方網站：www.staysafeonline.org）。",
    "https://www.staysafeonline.org/articles/public-computers-and-public-wi-fi-how-to-stay-safe-out-and-about"],
  ["Apple 支援：更改 iPhone 上的通知設定（官方網站：support.apple.com）。",
    "https://support.apple.com/zh-tw/guide/iphone/-iph7c3d96bab/ios"],
  ["Google Android 說明：控管 Android 裝置上的通知（官方網站：support.google.com，文件編號 9079661）。",
    "https://support.google.com/android/answer/9079661?hl=zh-Hant"],
]);

export const sourceLinksCheckedOn = "2026-12-28";

export function referenceUrl(paragraph: string) {
  const match = /^\[資料\d+\]\s*(.+)$/.exec(paragraph.trim());
  return match ? sourceUrls.get(match[1]) : undefined;
}

const scenarios = [
  { slug: "booking-privacy-payment-safety-checklist", title: "付款前", detail: "先看點數卡與轉帳警訊" },
  { slug: "suspicious-link-first-response", title: "已點連結", detail: "依登入、下載情況處理" },
  { slug: "safety-and-privacy-guide", title: "已提供資料", detail: "查核帳號與保留紀錄" },
];

// Called with the visible cards in this category, not all CMS records.
export function safetyShortcuts(cards: readonly { slug: string }[]) {
  return scenarios.filter(({ slug }) => cards.some((card) => card.slug === slug));
}

export const guidesByCategory = new Map([
  ["safety-guide", { href: "/guides/booking-safety-guide", label: "預約安全指南：付款、隱私與同意" }],
  ["booking-guide", { href: "/guides/delivery-tea-guide", label: "外送茶流程與費用計算範例" }],
  ["beginner-guide", { href: "/guides/fixed-location-guide", label: "定點茶與外送茶的地點、費用差別" }],
]);

// Connect only matching subjects; unrelated digital safety posts need no booking pitch.
export const guideByArticle = new Map([
  ["service-quote-total-checklist", guidesByCategory.get("booking-guide")],
  ["smooth-booking-master-guide", guidesByCategory.get("booking-guide")],
  ["appointment-change-message-templates", guidesByCategory.get("booking-guide")],
  ["booking-time-location-communication-guide", guidesByCategory.get("beginner-guide")],
  ["first-relaxation-planning-guide", guidesByCategory.get("beginner-guide")],
  ["booking-privacy-payment-safety-checklist", guidesByCategory.get("safety-guide")],
  ["safe-meeting-guide", guidesByCategory.get("beginner-guide")],
  ["safety-and-privacy-guide", guidesByCategory.get("safety-guide")],
]);
