import type { Metadata } from "next";
import Link from "next/link";
import ArticleCards from "@/components/ArticleCards";
import ArticleCenterNav from "@/components/ArticleCenterNav";
import GuideShortcuts from "@/components/GuideShortcuts";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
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
  const heading = featured ? "熱門文章" : "全部文章";
  const displayed = featured
    ? allArticles.filter((item) => item.is_featured).sort((a, b) => (a.featured_order ?? 0) - (b.featured_order ?? 0))
    : allArticles;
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
        <p>想核對報價、改期或保護個資？依主題找清單與訊息範本，或先比較不同地區與服務方式。</p>
      </header>
      <GuideShortcuts />
      <ArticleCenterNav categories={categories} active={featured ? "featured" : "all"} />
      {displayed.length ? <ArticleCards articles={displayed} /> : <p className="article-empty">目前這個分類尚無文章。</p>}
    </main>
  </>;
}
