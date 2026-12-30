import type { Metadata } from "next";
import BrandMark from "@/components/BrandMark";
import Link from "next/link";
import { publicCache } from "@/lib/public-cache";
import { notFound, permanentRedirect } from "next/navigation";
import AgeGate from "@/components/AgeGate";
import RegionNav from "@/components/RegionNav";
import MobileMenu from "@/components/MobileMenu";
import { getContentSettings, getPublishedArticleCards, getPublishedProfilePageForCity, getSiteSettings, mediaUrl, profileCardPath } from "@/lib/cms";
import { createPublicClient } from "@/lib/supabase/public";
import { completeOpenGraph } from "@/lib/seo-metadata";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, breadcrumbStructuredData, imageStructuredData } from "@/lib/structured-data";
import CityProfileGrid, { type CityProfileCard } from "@/components/CityProfileGrid";
import { getCityFaqs, getCitySeoContent } from "@/data/city-seo-content";
import { cityEditorialMetadata, cityTravelSource } from "@/data/city-editorial";
import { hasCityQuestion, withCityPlanningFaq } from "@/data/city-planning-faq";
import { seoGuides } from "@/data/seo-guides";
import CityPagination from "@/components/CityPagination";
import { CITY_PAGE_SIZE, cityPageHref, cityPageNumber } from "@/lib/city-pagination";
import { cityRecommendations } from "@/lib/article-recommendations";
import styles from "./city-arrival.module.css";

const arrivals = new Map([
  ["taipei", {
    question: "約在台北車站，怎麼說才不會走錯出口？",
    answer: "台北車站是板南線（BL12）與淡水信義線（R10）的轉乘站。先確認是捷運還是台鐵大廳，再約好出口編號與站內或站外，例如「捷運 M2 出口外」，不用傳即時定位。",
    label: "台北捷運出口與站內圖",
    url: "https://web.metro.taipei/pages2026/WebStation/051/1",
  }],
  ["taichung", {
    question: "高鐵台中站和台鐵台中站是同一站嗎？",
    answer: "不是。搭高鐵到台中後，可從二樓 3 號出口沿通廊走到台鐵新烏日站，再搭往台中站的列車。若約在台中車站附近，請把步行、候車與車程算進抵達時間。",
    label: "台灣高鐵台中站轉乘資訊",
    url: "https://www.thsrc.com.tw/ArticleContent/3301e395-46b8-47aa-aa37-139e15708779/",
  }],
  ["kaohsiung", {
    question: "高鐵左營站和高雄車站是同一站嗎？",
    answer: "不是。高鐵左營站可轉乘捷運左營站（R16），高雄車站則是捷運紅線的 R11。車票寫「左營」而目的地在高雄車站時，請把轉乘和出站時間另外算進去。",
    label: "高雄捷運左營站位置圖",
    url: "https://www.krtc.com.tw/Guide/station_map?n=R16",
  }],
]);

const withCity = (text: string, city: string) => text.replace(/\{city\}/g, city);
export const revalidate = 300;
// Public city pages use ISR so crawlers and visitors can reuse the rendered
// response instead of making the Worker rebuild every page on every request.
// Admin saves and profile syncs explicitly invalidate the related cache tags.

const getLocation = publicCache(async (regionSlug: string, citySlug: string) => {
  const supabase = createPublicClient();
  const loadRegion = () => supabase
      .from("regions")
      .select("id,slug,name,english_name,summary,image_path,cities(slug,name,page_title,summary,gallery_title,gallery_description,seo_title,seo_description,faqs,published)")
      .eq("slug", regionSlug)
      .eq("published", true)
      .maybeSingle();
  let result = await loadRegion();
  if (result.error) result = await loadRegion();
  if (result.error) throw result.error;
  const dbRegion = result.data;
  if (dbRegion) {
    const dbCity = (dbRegion.cities ?? []).find((item) => item.slug === citySlug && item.published) ?? null;
    return { region: { slug: dbRegion.slug, name: dbRegion.name, english: dbRegion.english_name ?? "TAIWAN", summary: dbRegion.summary ?? "", image: dbRegion.image_path ?? "/placeholders/hero.svg" }, city: dbCity };
  }
  // The database is the source of truth for public visibility. Falling back to
  // seed data here would make a hidden region accessible through its old URL.
  return { region: undefined, city: undefined };
}, ["public-location"], { revalidate: 300, tags: ["regions"] });

type CityPageProps = { params: Promise<{ slug: string; city: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: CityPageProps): Promise<Metadata> {
  const { slug, city: citySlug } = await params;
  const page = cityPageNumber((await searchParams).page);
  if (page === null) return { robots: { index: false, follow: true } };
  const [location, settings] = await Promise.all([getLocation(slug, citySlug), getSiteSettings()]);
  if (!location.region || !location.city) return {};
  const url = cityPageHref(`/regions/${slug}/${citySlug}`, page);
  const editorial = cityEditorialMetadata(location.city);
  const title = page > 1 ? `${location.city.name}公開形象列表｜第 ${page} 頁` : editorial.title || `${location.city.name}成人形象介紹與預約諮詢`;
  const baseDescription = editorial.description || `${location.city.name}地區的成人形象展示與合法預約諮詢資訊。重視隱私、成年限定、清楚溝通與雙方同意。`;
  const description = page > 1
    ? `${location.city.name}公開形象列表第 ${page} 頁，從第 ${(page - 1) * CITY_PAGE_SIZE + 1} 筆開始。可依頁碼瀏覽，或返回${location.city.name}首頁查交通與常見問題。`
    : baseDescription;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: completeOpenGraph({
      url,
      siteName: settings.brand.name,
      title,
      description,
      image: location.region.image,
      imageAlt: `${location.city.name}地區形象照`,
    }),
  };
}

export default async function CityPage({ params, searchParams }: CityPageProps) {
  const { slug, city: citySlug } = await params;
  const search = await searchParams;
  const page = cityPageNumber(search.page);
  if (page === null) notFound();
  const isFirstPage = page === 1;
  const offset = (page - 1) * CITY_PAGE_SIZE;
  const [{ region, city }, profilePage, content, settings, allArticleCards] = await Promise.all([
    getLocation(slug, citySlug),
    getPublishedProfilePageForCity(slug, citySlug, offset, CITY_PAGE_SIZE),
    getContentSettings(),
    getSiteSettings(),
    isFirstPage ? getPublishedArticleCards() : [],
  ]);
  if (!region || !city) notFound();
  const cityUrl = `/regions/${region.slug}/${city.slug}`;
  if (search.page === "1") permanentRedirect(cityUrl);
  if (page > 1 && (page > Math.ceil(profilePage.total / CITY_PAGE_SIZE) || !profilePage.profiles.length)) notFound();
  const publishedArticles = cityRecommendations(allArticleCards, city.name);
  const displayedProfiles = profilePage.profiles;
  const profileTotal = profilePage.total;
  const profileCards: CityProfileCard[] = displayedProfiles.map((profile) => {
    const name = profile.display_name;
    const image = mediaUrl(profileCardPath(profile));
    const firstImageAlt = [...(profile.profile_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.alt_text;
    return {
      id: profile.id,
      slug: profile.slug,
      name,
      image,
      imageAlt: firstImageAlt || `${name}合法形象展示照片`,
    };
  });
  const pageUrl = cityPageHref(cityUrl, page);
  const localContent = getCitySeoContent(city.slug, city.name);
  const travelSource = cityTravelSource(city.slug);
  const cityFaqs = isFirstPage ? withCityPlanningFaq(city.slug, page, getCityFaqs(city.name, city.faqs)) : [];
  const arrival = isFirstPage ? arrivals.get(city.slug) : undefined;
  const arrivalFaq = arrival && !hasCityQuestion(cityFaqs, arrival.question) ? arrival : undefined;
  const visibleFaqs = arrivalFaq ? [arrivalFaq, ...cityFaqs] : cityFaqs;
  const cityStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbStructuredData([
        { name: "首頁", path: "/" },
        { name: region.name, path: `/regions/${region.slug}` },
        { name: city.name, path: cityUrl },
      ]),
      {
        "@type": "ItemList",
        "@id": `${absoluteUrl(pageUrl)}#profiles`,
        name: `${city.name}形象介紹`,
        numberOfItems: displayedProfiles.length,
        // Only describe the cards initially visible on the page. Including
        // hundreds of hidden load-more cards creates a very large HTML/JSON-LD
        // response and can exhaust a small Cloudflare Worker.
        itemListElement: displayedProfiles.map((profile, index) => {
          const name = profile.display_name;
          const image = mediaUrl(profileCardPath(profile));
          const profileSlug = profile.slug;
          return {
            "@type": "ListItem",
            position: offset + index + 1,
            url: absoluteUrl(`/profiles/${profileSlug}`),
            name,
            image: imageStructuredData(image, `${name}形象照片`),
          };
        }),
      },
      ...(visibleFaqs.length ? [{
        "@type": "FAQPage",
        "@id": `${absoluteUrl(pageUrl)}#faq`,
        mainEntity: visibleFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }] : []),
    ],
  };

  return (
    <main className="city-page">
      <JsonLd data={cityStructuredData} />
      <AgeGate />
      <header className="detail-header">
        <MobileMenu />
        <Link className="brand" href="/"><BrandMark /><span>{settings.brand.name}</span></Link>
        <div className="detail-header-actions">
          <Link className="detail-back-link" href={`/regions/${region.slug}`}>返回{region.name}</Link>
          <a className="nav-cta detail-line-cta" href={settings.brand.line_url} target="_blank" rel="noopener noreferrer">{settings.navigation.line_cta}</a>
        </div>
      </header>
      <RegionNav />

      <section className="profile-section section" id="main-content" tabIndex={-1}>
        <div className="section-heading">
          <div className="article-breadcrumbs"><Link href="/">首頁</Link><span>/</span><Link href={`/regions/${region.slug}`}>{region.name}</Link><span>/</span><strong>{city.name}</strong></div>
          <h1>{city.page_title || `${city.name}地區精選資訊`}{page > 1 && `｜第 ${page} 頁`}</h1>
          {isFirstPage
            ? <p>{city.gallery_description || `瀏覽${city.name}地區的成人形象介紹與公開資訊；實際內容與可安排情況，請透過正式聯絡方式確認。`}</p>
            : <p>本頁顯示第 {offset + 1} 至 {offset + displayedProfiles.length} 筆。</p>}
          <p className="city-profile-count">目前共整理 {profileTotal} 筆公開形象資訊；頁面數量不代表即時可安排。</p>
          {!isFirstPage && <nav className={styles.sources} aria-label={`${city.name}首頁資訊`}>
            <Link href={`${cityUrl}#city-info`} prefetch={false}>{city.name}地區與交通</Link>
            <Link href={`${cityUrl}#faq`} prefetch={false}>常見問題</Link>
          </nav>}
        </div>
        {arrivalFaq && <aside className={styles.arrival} aria-labelledby="arrival-title">
          <h2 id="arrival-title">{arrivalFaq.question}</h2>
          <p>{arrivalFaq.answer} <a href={arrivalFaq.url} rel="noreferrer">{arrivalFaq.label}</a></p>
        </aside>}
        <div className="city-gallery-heading"><h2>{city.gallery_title || `${city.name}${content.labels.city_gallery_heading_suffix}`}</h2></div>
        {profileCards.length ? <CityProfileGrid profiles={profileCards} regionSlug={slug} citySlug={citySlug} page={page} /> : <p className="city-empty">目前此地區尚無公開形象資料，請稍後再查看。</p>}
        <p className="city-page-status">第 {page}／{Math.max(1, Math.ceil(profileTotal / CITY_PAGE_SIZE))} 頁</p>
        <CityPagination base={cityUrl} page={page} totalPages={Math.ceil(profileTotal / CITY_PAGE_SIZE)} />
      </section>

      {isFirstPage && <>
      <section className="city-seo section" id="city-info">
        <div><p className="eyebrow">LOCAL PLANNING</p><h2>{city.name}{content.labels.city_info_heading_suffix}</h2></div>
        <div>
          <p>{city.summary || `${city.name}地區提供成人形象介紹與合法預約諮詢資訊，所有互動皆以成年人、自願、尊重隱私為前提。`}</p>
          <p>{localContent.localContext}</p>
          <p>{localContent.timing}</p>
          <p>{localContent.planning}</p>
          <p>{withCity(content.labels.city_info_notice, city.name)}</p>
        </div>
      </section>

      <section className="city-local-guide section" aria-labelledby="city-local-guide-title">
        <div>
          <p className="eyebrow">AREA CHECK</p>
          <h2 id="city-local-guide-title">{city.name}詢問前的地區確認</h2>
          <p>常見搜尋生活圈包含下列區域；是否能安排、交通時間與實際地點仍以正式回覆為準。</p>
          <ul>{localContent.areas.map((area) => <li key={area}>{area}</li>)}</ul>
          <div className={styles.sources}>
            <a href={travelSource.url} rel="noreferrer">{travelSource.label}</a>
            {city.slug === "kaohsiung" && <a href="https://www.krtc.com.tw/Guide/station_map?n=R11" rel="noreferrer">高雄捷運高雄車站位置圖</a>}
            {region.slug === "east-islands" && <Link href="/regions/east-islands#travel-check">東部及離島出發前查核表</Link>}
          </div>
        </div>
        <div className="city-guide-links">
          <h2>先閱讀流程與安全指南</h2>
          {seoGuides.map((guide) => <Link href={`/guides/${guide.slug}`} key={guide.slug}><strong>{guide.title}</strong><span>{guide.teaser}</span></Link>)}
        </div>
      </section>

      {publishedArticles.length > 0 && <section className="city-article-links section" aria-labelledby="city-article-links-title">
        <div><p className="eyebrow">RELATED ARTICLES</p><h2 id="city-article-links-title">預約前延伸閱讀</h2></div>
        <div>{publishedArticles.map((article) => <Link href={`/articles/${article.slug}`} key={article.slug}><strong>{article.title}</strong><span>{article.excerpt || "閱讀流程、安全與隱私注意事項。"}</span></Link>)}</div>
      </section>}

      <section className="city-faq section" id="faq" aria-labelledby="city-faq-title">
        <p className="eyebrow">FAQ</p><h2 id="city-faq-title">{city.name}地區常見問題</h2>
        <div>{cityFaqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div>
      </section>

      </>}

      <section className="contact section">
        <p className="eyebrow">CONTACT</p><h2>詢問{city.name}地區資訊</h2>
        <p>請透過 LINE 說明地區與方便聯絡的時間；是否能安排及合法內容，均以實際回覆為準。</p>
        <a className="button primary" href={settings.brand.line_url} target="_blank" rel="noopener noreferrer">加入 LINE 諮詢</a>
      </section>
    </main>
  );
}

