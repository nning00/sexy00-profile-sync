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
  const cards = publicCards(articles);
  const relatedArticles = cards.filter((article) => guide.relatedArticleSlugs?.includes(article.slug));
  const showSafetyIndex = guide.slug === "booking-safety-guide" &&
    cards.some((article) => article.article_categories?.slug === "safety-guide" && article.article_categories.published);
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
      {
        "@type": "Article", "@id": `${guideUrl}#article`, headline: guide.title,
        description: guide.description, mainEntityOfPage: { "@type": "WebPage", "@id": guideUrl },
        url: guideUrl, inLanguage: "zh-Hant", dateModified: guide.dateModified,
        author: { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: settings.brand.name },
        publisher: { "@id": `${siteUrl}/#organization` },
        citation: guide.sections.flatMap((section) => section.source ? [section.source.href] : []),
      },
      breadcrumbStructuredData([{ name: "首頁", path: "/" }, { name: "完整指南", path: "/guides" }, { name: guide.title, path: `/guides/${guide.slug}` }]),
      { "@type": "FAQPage", mainEntity: guide.faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) },
    ],
  };
  return <><SiteHeader /><main className="guide-page" id="main-content" tabIndex={-1}><JsonLd data={structuredData} /><article className="guide-shell">
    <nav className="article-breadcrumbs" aria-label="麵包屑"><Link href="/">首頁</Link><span>/</span><Link href="/guides">完整指南</Link></nav>
    <p className="eyebrow">{guide.eyebrow}</p>
    <h1>{guide.title}</h1>
    <p className={styles.byline}>
      <strong>{settings.brand.name}內容編輯團隊</strong>
      <time dateTime={guide.dateModified}>{guide.dateModified.slice(0, 10)} 修訂</time>
    </p>
    <p className={styles.lead}>{guide.description}</p>
    {isDirectory && <>
      <nav className={styles.shortcuts} aria-label="地區總覽段落">
        <a href="#cities">查縣市</a>
        <a href="#transport">查交通與轉乘</a>
      </nav>
      <section id="cities" className={styles.directorySection}>
        <h2>全台地區與城市對照表</h2>
        {cityGroups.length === 0 ? <p>目前無法列出城市入口，請稍後再試。</p> : <table className={styles.directory}>
          <caption>選擇目的地所在的城市；想比較附近縣市，請選專區。</caption>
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
        </table>}
      </section>
    </>}
    {guide.sections.map((section, index) => (
      <section key={section.heading} id={isDirectory && index === 0 ? "transport" : undefined}>
        <h2>{section.heading}</h2>
        {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {section.steps && <ol className={styles.steps}>{section.steps.map((step) => <li key={step}>{step}</li>)}</ol>}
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
        {section.source && (
          <div className={styles.reading}>
            <a href={section.source.href} rel="noreferrer">{section.source.label}</a>
          </div>
        )}
      </section>
    ))}
    <section className="guide-faq"><h2>常見問題</h2>{guide.faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</section>
    <section>
      <h2>延伸閱讀</h2>
      <div className={styles.reading}>
        {showSafetyIndex && <Link href="/articles/category/safety-guide">已點連結或提供資料？按情況查看安全指南</Link>}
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
    <div className="article-notice">
      <strong>編輯原則：</strong>站內分類依公開頁面整理，案例與金額只作示範。段落下方的官方資料可用來查證，實際資訊以來源最新公告為準。本文不構成法律、醫療或服務承諾。
    </div>
  </article></main></>;
}
