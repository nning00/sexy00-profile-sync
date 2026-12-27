// Update only the original public copy, never a later edit in the CMS.
const taipeiLegacyTitle = "台北外約及定點服務｜全套排毒服務";
const taipeiLegacyDescription = "台北外約怕踩雷？來這就對了！堅持真人實照、口碑嚴選，所見即所得。預約全程保密，價格公開無隱藏消費，看滿意再決定！現在聯繫立享新客首約優惠，全台定點與外約隨時為您服務。";

type CityMetadata = { slug: string; seo_title: string | null; seo_description: string | null };

export function cityEditorialMetadata({ slug, seo_title, seo_description }: CityMetadata) {
  return {
    title: slug === "taipei" && seo_title?.trim() === taipeiLegacyTitle
      ? "台北外約及定點資訊｜行政區、交通與費用確認"
      : seo_title,
    description: slug === "taipei" && seo_description?.trim() === taipeiLegacyDescription
      ? "查看台北各區的外約及定點資訊。從台北車站的捷運出口、中山與信義區的轉乘時間，到跨區交通費、延遲及改期條件，逐項核對再決定。"
      : seo_description,
  };
}

export const railInfo = { label: "台鐵時刻與營運公告", url: "https://www.railway.gov.tw/tra-tip-web/tip" };
export const airportInfo = { label: "澎湖機場即時航班", url: "https://www.mkport.gov.tw/main/" };
export const ferryInfo = { label: "澎湖輪船班查詢", url: "https://tnc-kao.com.tw/schedule" };
const busInfo = { label: "公路客運即時動態", url: "https://www.taiwanbus.tw/" };

export function cityTravelSource(slug: string) {
  switch (slug) {
    case "penghu": return airportInfo;
    case "nantou":
    case "miaoli":
    case "pingtung": return busInfo;
    default: return railInfo;
  }
}
