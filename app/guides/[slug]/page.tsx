import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import { findSeoGuide, seoGuides } from "@/data/seo-guides";
import { publicCards } from "@/lib/article-recommendations";
import { getPublicRegions, getPublishedArticleCards, getSiteSettings } from "@/lib/cms";
import { completeOpenGraph } from "@/lib/seo-metadata";
import { absoluteUrl, breadcrumbStructuredData, siteUrl } from "@/lib/structured-data";
import styles from "./guide.module.css";

export const revalidate = 3600;
export function generateStaticParams() { return seoGuides.map((guide) => ({ slug: guide.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const guide = findSeoGuide((await params).slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: completeOpenGraph({ url: `/guides/${guide.slug}`, title: guide.title, description: guide.description, type: "article" }),
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = findSeoGuide((await params).slug);
  if (!guide) notFound();
  const [regions, settings, articles] = await Promise.all([
    getPublicRegions(),
    getSiteSettings(),
    guide.relatedArticleSlugs?.length ? getPublishedArticleCards() : [],
  ]);
  const relatedArticles = publicCards(articles).filter((article) => guide.relatedArticleSlugs?.includes(article.slug));
  const isDirectory = guide.slug === "taiwan-region-directory";
  const cityGroups = regions.map((region) => ({
    name: region.name,
    href: `/regions/${region.slug}`,
    cities: (region.cities ?? []).filter((city) => city.published).sort((a, b) => a.sort_order - b.sort_order),
  })).filter((region) => region.cities.length > 0);
  const guideUrl = absoluteUrl(`/guides/${guide.slug}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", "@id": `${guideUrl}#article`, headline: guide.title, description: guide.description, mainEntityOfPage: { "@type": "WebPage", "@id": guideUrl }, url: guideUrl, inLanguage: "zh-Hant", author: { "@id": `${siteUrl}/#organization` }, publisher: { "@id": `${siteUrl}/#organization` } },
      breadcrumbStructuredData([{ name: "首頁", path: "/" }, { name: "完整指南", path: "/guides" }, { name: guide.title, path: `/guides/${guide.slug}` }]),
      { "@type": "FAQPage", mainEntity: guide.faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) },
    ],
  };
  return <><SiteHeader /><main className="guide-page" id="main-content" tabIndex={-1}><JsonLd data={structuredData} /><article className="guide-shell">
    <nav className="article-breadcrumbs" aria-label="麵包屑"><Link href="/">首頁</Link><span>/</span><Link href="/guides">完整指南</Link></nav>
    <p className="eyebrow">{guide.eyebrow}</p><h1>{guide.title}</h1><p className="guide-lead">{guide.description}</p>
    <div className="article-author"><strong>{settings.brand.name}內容編輯團隊</strong><span>依公開資訊、安全原則與實際網站流程整理</span></div>
    {isDirectory && cityGroups.length > 0 && (
      <section>
        <h2>全台地區與城市對照表</h2>
        <table className={styles.directory}>
          <caption>依本站目前公開的城市頁整理</caption>
          <thead><tr><th scope="col">專區</th><th scope="col">城市入口</th></tr></thead>
          <tbody>
            {cityGroups.map((region) => (
              <tr key={region.href}>
                <th scope="row"><Link href={region.href}>{region.name}</Link></th>
                <td><div className={styles.cities}>
                  {region.cities.map((city) => <Link key={city.slug} href={`${region.href}/${city.slug}`}>{city.name}</Link>)}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={styles.reading}>
          <a href="https://web.metro.taipei/pages2026/WebStation/051/1" rel="noreferrer">台北捷運：查台北車站出口與站內圖</a>
          <a href="https://www.thsrc.com.tw/ArticleContent/3301e395-46b8-47aa-aa37-139e15708779/" rel="noreferrer">台灣高鐵：查台中站轉乘與接駁資訊</a>
        </div>
      </section>
    )}
    {guide.sections.map((section) => (
      <section key={section.heading}>
        <h2>{section.heading}</h2>
        {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {section.points && <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>}
        {section.table && (
          <table className={styles.comparison}>
            <caption>{section.table.caption}</caption>
            <thead><tr>{section.table.headers.map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
            <tbody>
              {section.table.rows.map(([label, first, second]) => (
                <tr key={label}><th scope="row">{label}</th><td>{first}</td><td>{second}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    ))}
    <section className="guide-faq"><h2>常見問題</h2>{guide.faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</section>
    <section>
      <h2>延伸閱讀</h2>
      <div className={styles.reading}>
        {relatedArticles.map((article) => <Link key={article.slug} href={`/articles/${article.slug}`}>{article.title}</Link>)}
        {seoGuides.filter((item) => item.slug !== guide.slug).map((item) => (
          <Link key={item.slug} href={`/guides/${item.slug}`}>{item.title}</Link>
        ))}
      </div>
    </section>
    {!isDirectory && cityGroups.length > 0 && (
      <section className="guide-city-links">
        <h2>前往城市資訊</h2>
        <p>選擇地區後查看目前公開資料；頁面數量不代表即時可安排。</p>
        <div>{cityGroups.flatMap((region) => region.cities.map((city) => (
          <Link href={`${region.href}/${city.slug}`} key={city.id}>{city.name}</Link>
        )))}</div>
      </section>
    )}
    <div className="article-notice">內容僅供一般資訊與安全教育使用，不構成法律、醫療或服務承諾；實際活動請遵守所在地法規。</div>
  </article></main></>;
}
