import type { CityFaq } from "./city-seo-content";

// Public first pages only. Keep supplements out of the admin form and saved FAQs.
const planning = new Map<string, CityFaq>([
  ["taipei", {
    question: "在信義區看完活動，還趕得上到中山的行程嗎？",
    answer: "散場時間不等於上車時間。先查場館出口到捷運站的步行路線，再算進排隊、搭車和出站後的步行時間。若下一站時間固定，先決定最晚要幾點離場。",
  }],
  ["new-taipei", {
    question: "在板橋上車、到新莊下車，只說「新北」夠嗎？",
    answer: "最好分開寫出發點和目的地，例如「從板橋車站出發，到新莊哪一站下車比較近？」確認站名後再查轉乘方式，不必先提供住家地址。",
  }],
  ["keelung", {
    question: "基隆下雨時，怎麼選方便會合又不會淋雨的地方？",
    answer: "先分清楚是基隆車站還是七堵車站，再選雙方都找得到的室內公共地標，例如服務台旁。從車站改到市區時，先確認最後一段要走多遠。",
  }],
  ["taoyuan", {
    question: "車票寫「桃園」，該往青埔還是桃園市區？",
    answer: "先看票面是高鐵還是台鐵。高鐵桃園站在青埔，台鐵桃園站在桃園區。要去中壢時，再以實際下車站查下一段車程，不要只用「桃園站」搜尋。",
  }],
  ["hsinchu", {
    question: "到新竹園區，怎麼避免導航把人帶到另一個入口？",
    answer: "把目的地設成約好的園區入口或附近公車站，不要只輸入「新竹科學園區」。從竹北和新竹市區出發的路線不同，請分別查詢預計出發時段的交通。",
  }],
  ["miaoli", {
    question: "搭火車到竹南，再去頭份要預留哪一段時間？",
    answer: "把竹南站當成轉乘點，另查往頭份的上車位置和班次。若抵達時剛好錯過一班車，用下一班估算到達時間，比只看地圖上的行車時間實際。",
  }],
  ["taichung", {
    question: "從北屯開車去西屯，怎麼估算停車後的抵達時間？",
    answer: "先把導航終點設成預計使用的停車場，再查從停車場步行到目的地的路線。假日可另存一個備用停車場，避免到了西屯才臨時繞路。",
  }],
  ["changhua", {
    question: "行程從彰化市改到員林，原來的回程車票還能照用嗎？",
    answer: "先看票面起站與車次，再查這班車是否停靠員林。若起站不同，請向售票窗口確認是否需要改票；不要只看兩地都在彰化縣就直接換站上車。",
  }],
  ["nantou", {
    question: "從草屯前往埔里，還要折返南投市，該先查哪一段？",
    answer: "先查埔里回南投市的末段交通，確認要不要轉車，再從最晚可搭的班次往前排。去程和回程目的地不同，不能直接把去程時間乘以二。",
  }],
  ["yunlin", {
    question: "在虎尾和斗六之間移動，怎麼看懂「雲林站」？",
    answer: "高鐵雲林站在虎尾，不是台鐵斗六站。若有人在斗六等你，請把高鐵到站後的轉乘另列一段，並告知預計到斗六的時間。",
  }],
  ["chiayi", {
    question: "到嘉義後要去民雄，查車時要輸入哪個起站？",
    answer: "看清票面是高鐵嘉義站還是台鐵嘉義站。若從高鐵站出發，查詢台鐵嘉義到民雄的班次前，還要先算進兩站之間的接駁和候車時間。",
  }],
  ["tainan", {
    question: "在台南中西區的巷弄碰面，地圖標記不清楚怎麼辦？",
    answer: "先用兩條路的完整路名和路段確認交叉口，再說好在哪一側的公共地標會合。若從東區步行過來，可先確認行人能通行的路線，不用沿著汽車導航繞行。",
  }],
  ["kaohsiung", {
    question: "從左營到前鎮，活動散場後改搭捷運要先看什麼？",
    answer: "先確認前鎮的目的地靠近哪個站，查清轉乘方向，再核對每段的末班車。若多人同行，可在出站後選一個地標集合，避免在擁擠的月台等人。",
  }],
  ["pingtung", {
    question: "從東港回屏東市或潮州，怎麼選回程路線？",
    answer: "以最後要到的車站或市區地標分別查詢，不要只查「東港回屏東」。若還要轉搭火車，核對客運下車處到月台的步行時間，再決定在哪裡轉車。",
  }],
  ["yilan", {
    question: "週末到宜蘭，還沒確定會在礁溪還是羅東下車怎麼約時間？",
    answer: "先約一個更新行程的時間點，例如上車後核對停靠站，再回報預計抵達哪一站。若對方在宜蘭市，請另外確認是到下車站會合，還是要自己轉車進市區。",
  }],
  ["hualien", {
    question: "在花蓮車站接人，要怎麼避免分別等在前站和後站？",
    answer: "出站前先看站內的前、後站指標，傳給對方出口名稱和附近的公共地標。若接著去吉安，請先約好上車側，再以同一個出口查路線。",
  }],
  ["taitung", {
    question: "從台東車站進市區，晚上還要去知本，行李怎麼安排？",
    answer: "先決定是否需要折返台東車站取行李。若要寄放，先確認可取件時間，再把取件和前往知本的交通排進行程，避免最後一班車前還得回頭。",
  }],
  ["penghu", {
    question: "飛往澎湖的班機延誤，什麼時候再確認馬公的行程？",
    answer: "先告知航班延誤，等航空公司更新到達時間或實際落地後，再把領行李與機場到馬公市區的車程加進去。若接著要搭船，另向船公司確認報到截止時間。",
  }],
]);

function questionKey(text: string) {
  return text.normalize("NFKC").replace(/臺/g, "台").replace(/[\s，,。?！!]/g, "");
}

export function hasCityQuestion(items: CityFaq[], question: string) {
  const key = questionKey(question);
  return items.some((faq) => questionKey(faq.question) === key);
}

export function withCityPlanningFaq(slug: string, page: number, items: CityFaq[]): CityFaq[] {
  const extra = page === 1 ? planning.get(slug) : undefined;
  return extra && !hasCityQuestion(items, extra.question) ? [extra, ...items] : items;
}
