import type { Metadata } from "next";
import Link from "next/link";
import ArticleCards from "@/components/ArticleCards";
import ArticleCenterNav from "@/components/ArticleCenterNav";
import GuideShortcuts from "@/components/GuideShortcuts";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import { articleListing } from "@/lib/article-recommendations";
import { getArticleCategories, getPublishedArticleCards } from "@/lib/cms";
import { completeOpenGraph } from "@/lib/seo-metadata";
import { absoluteUrl, breadcrumbStructuredData } from "@/lib/structured-data";
import styles from "./editorial.module.css";

const articlesTitle = "預約與數位安全文章｜費用核對、改期範本與隱私設定";
const articlesDescription = "依情境找文章：比較報價、確認改期或取消、保護照片隱私。另有公共 Wi-Fi、QR Code 與手機鎖定通知的安全檢查步驟。";
export const metadata: Metadata = {
  title: articlesTitle,
  description: articlesDescription,
  alternates: { canonical: "/articles" },
  openGraph: completeOpenGraph({ url: "/articles", title: articlesTitle, description: articlesDescription }),
};

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  const [allArticles, categories] = await Promise.all([getPublishedArticleCards(), getArticleCategories()]);
  const featured = view === "featured";
  const { heading, displayed } = articleListing(allArticles, featured);
  function readingLink(slug: string, label: string) {
    if (!displayed.some((article) => article.slug === slug)) return label;
    return <Link href={`/articles/${slug}`} className={styles.inlineLink}>{label}</Link>;
  }
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbStructuredData([{ name: "首頁", path: "/" }, { name: heading, path: "/articles" }]),
      {
        "@type": "ItemList", name: heading, numberOfItems: displayed.length,
        itemListElement: displayed.map(({ title, slug }, index) => ({
          "@type": "ListItem", position: index + 1, name: title, url: absoluteUrl(`/articles/${slug}`),
        })),
      },
    ],
  };
  return <>
    <SiteHeader />
    <main className="article-center" id="main-content" tabIndex={-1}>
      <JsonLd data={structuredData} />
      <header>
        <div className="article-breadcrumbs"><Link href="/">首頁</Link><span>/</span><strong>{heading}</strong></div>
        <p className="eyebrow">ARTICLE CENTER</p>
        <h1>{heading}</h1>
        {featured ? (
          <p>想找其他主題？選擇「全部文章」，或依分類查找預約、安全和舒壓指南。</p>
        ) : (
          <div className={styles.hubIntro}>
            <p><strong>安排前：</strong>
              {readingLink("service-quote-total-checklist", "核對報價與總費用")}、
              {readingLink("appointment-change-message-templates", "用訊息確認改期或取消")}、
              {readingLink("photo-sharing-privacy-checklist", "檢查照片裡的定位資訊")}。
            </p>
            <p><strong>外出時：</strong>
              {readingLink("public-wifi-safety-checklist", "辨認公共 Wi-Fi 熱點")}、
              {readingLink("qr-code-safety-before-opening", "掃 QR Code 後先看網址")}、
              {readingLink("lock-screen-notification-privacy", "隱藏鎖定畫面的訊息預覽")}。
            </p>
          </div>
        )}
      </header>
      <GuideShortcuts />
      <ArticleCenterNav categories={categories} active={featured ? "featured" : "all"} />
      {displayed.length ? <ArticleCards articles={displayed} /> : <p className="article-empty">目前這個分類尚無文章。</p>}
    </main>
  </>;
}
