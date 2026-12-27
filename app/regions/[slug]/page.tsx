import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import AgeGate from "@/components/AgeGate";
import BrandMark from "@/components/BrandMark";
import JsonLd from "@/components/JsonLd";
import MobileMenu from "@/components/MobileMenu";
import RegionNav from "@/components/RegionNav";
import { airportInfo, ferryInfo, railInfo } from "@/data/city-editorial";
import styles from "./region-planning.module.css";
import { getSiteSettings, mediaUrl } from "@/lib/cms";
import { completeOpenGraph } from "@/lib/seo-metadata";
import { createPublicClient } from "@/lib/supabase/public";
import { absoluteUrl, breadcrumbStructuredData, imageStructuredData } from "@/lib/structured-data";

export const revalidate = 300;
export const dynamicParams = true;

const getRegionOverview = unstable_cache(async (slug: string) => {
  const supabase = createPublicClient();
  const load = () => supabase
    .from("regions")
    .select("slug,name,english_name,summary,image_path,cities(slug,name,page_title,summary,sort_order,published)")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  let result = await load();
  if (result.error) result = await load();
  if (result.error || !result.data) return null;
  return {
    ...result.data,
    cities: [...(result.data.cities ?? [])]
      .filter((city) => city.published)
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}, ["public-region-overview"], { revalidate: 300, tags: ["regions"] });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [region, settings] = await Promise.all([getRegionOverview(slug), getSiteSettings()]);
  if (!region) return {};
  const title = `${region.name}城市與地區資訊`;
  const description = region.summary || `瀏覽${region.name}各城市的公開形象資料、服務內容與預約諮詢資訊。`;
  const image = mediaUrl(!region.image_path || region.image_path.startsWith("/placeholders/") ? settings.homepage.hero_image : region.image_path);
  return {
    title,
    description,
    alternates: { canonical: `/regions/${region.slug}` },
    openGraph: completeOpenGraph({
      url: `/regions/${region.slug}`,
      title,
      description,
      image,
      imageAlt: `${region.name}專區形象照`,
    }),
  };
}

export default async function RegionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [region, settings] = await Promise.all([getRegionOverview(slug), getSiteSettings()]);
  if (!region || region.cities.length === 0) notFound();
  const regionUrl = `/regions/${region.slug}`;
  const image = mediaUrl(!region.image_path || region.image_path.startsWith("/placeholders/") ? settings.homepage.hero_image : region.image_path);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbStructuredData([
        { name: "首頁", path: "/" },
        { name: region.name, path: regionUrl },
      ]),
      {
        "@type": "ItemList",
        "@id": `${absoluteUrl(regionUrl)}#cities`,
        name: `${region.name}城市列表`,
        numberOfItems: region.cities.length,
        itemListElement: region.cities.map((city, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: city.name,
          url: absoluteUrl(`/regions/${region.slug}/${city.slug}`),
        })),
      },
      imageStructuredData(image, `${region.name}專區形象照`),
    ],
  };

  return <main className="region-page">
    <JsonLd data={structuredData} />
    <AgeGate />
    <header className="detail-header">
      <MobileMenu />
      <Link className="brand" href="/"><BrandMark /><span>{settings.brand.name}</span></Link>
      <div className="detail-header-actions">
        <Link className="detail-back-link" href="/">返回首頁</Link>
        <a className="nav-cta detail-line-cta" href={settings.brand.line_url} target="_blank" rel="noopener noreferrer">{settings.navigation.line_cta}</a>
      </div>
    </header>
    <RegionNav />
    <section className="region-hero" id="main-content" tabIndex={-1}>
      <div className="region-hero-image"><Image src={image} alt={`${region.name}專區形象照`} fill priority unoptimized={image.startsWith("http")} sizes="(max-width: 800px) 100vw, 54vw" /></div>
      <div className="region-hero-copy">
        <p className="eyebrow">{region.english_name || "TAIWAN REGION"}</p>
        <h1>{region.name}</h1>
        <p>{region.summary || `瀏覽${region.name}各城市的公開形象資料與服務資訊。`}</p>
        <Link className="button primary" href={`/regions/${region.slug}/${region.cities[0].slug}`}>開始瀏覽{region.cities[0].name}</Link>
      </div>
    </section>
    <section className="section" aria-labelledby="region-city-heading">
      <div className="section-heading">
        <p className="eyebrow">CITY DIRECTORY</p>
        <h2 id="region-city-heading">選擇{region.name}城市</h2>
        <p>按目的地選擇城市，查看生活圈、交通及公開資訊。跨區移動可先查<Link className={styles.directory} href="/guides/taiwan-region-directory">全台縣市分區對照表</Link>。</p>
      </div>
      <div className="city-grid">
        {region.cities.map((city, index) => <Link className="city-card" href={`/regions/${region.slug}/${city.slug}`} key={city.slug}>
          <span>{String(index + 1).padStart(2, "0")}</span>
          <h3>{city.name}</h3>
          <p>{city.summary || city.page_title || `查看${city.name}地區公開資訊`}</p>
          <i>瀏覽{city.name} →</i>
        </Link>)}
      </div>
      {region.slug === "east-islands" && (
        <aside id="travel-check" aria-labelledby="travel-heading" className={styles.planning}>
          <h2 id="travel-heading">東部及離島交通異動去哪查？</h2>
          <p>出發前依交通方式核對去回程。若遇延誤，先確認下一班和接駁時間，再通知對方新的抵達時段。</p>
          <ul>
            <li><a href={railInfo.url} rel="noreferrer">{railInfo.label}</a>
              搭車往宜蘭、花蓮或台東，先對照日期、車次及下車站，再看營運公告是否影響沿途路段。</li>
            <li><a href={airportInfo.url} rel="noreferrer">{airportInfo.label}</a>
              飛往澎湖要看「到站」班機，從澎湖返程則看「離站」。按航班號碼核對預計時間與最新狀態。</li>
            <li><a href={ferryInfo.url} rel="noreferrer">{ferryInfo.label}</a>
              搭澎湖輪往返高雄與馬公，先看航行方向、開航日及抵達日，出發前再查船公司異動公告。</li>
          </ul>
          <p>連結查核日：<time dateTime="2026-12-28">2026 年 12 月 28 日</time>。本站不提供即時班表，請以各單位最新公告為準。</p>
        </aside>
      )}
    </section>
  </main>;
}

