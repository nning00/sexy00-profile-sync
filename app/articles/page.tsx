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

const articlesTitle = "預約前怎麼確認費用與安全？防詐、隱私與舒壓指南";
const articlesDescription = "從報價核對、改期溝通到隱私保護，依問題查找實用指南。參考費用範例、訊息範本和防詐清單，確認下一步怎麼做。";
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
    return <Link href={`/articles/${slug}`} style={{ color: "var(--editorial-accent)", textDecoration: "underline", textUnderlineOffset: ".2em" }}>{label}</Link>;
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
          <p>
            預約前先{readingLink("service-quote-total-checklist", "核對報價與總費用")}。
            行程有變時，記得{readingLink("appointment-change-message-templates", "用訊息確認改期或取消")}。
            分享照片前，先{readingLink("photo-sharing-privacy-checklist", "檢查個資與定位資訊")}。
          </p>
        )}
      </header>
      <GuideShortcuts />
      <ArticleCenterNav categories={categories} active={featured ? "featured" : "all"} />
      {displayed.length ? <ArticleCards articles={displayed} /> : <p className="article-empty">目前這個分類尚無文章。</p>}
    </main>
  </>;
}
