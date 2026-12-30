import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles } from "@/data/articles";
import { guideByArticle, referenceUrl, sourceLinksCheckedOn } from "@/data/article-editorial";
import styles from "../editorial.module.css";
import { articleParagraphs, getPublicNavigation, getPublishedArticle, getPublishedArticleCards, getSiteSettings, mediaUrl } from "@/lib/cms";
import { articleRecommendations } from "@/lib/article-recommendations";
import SiteHeader from "@/components/SiteHeader";
import { articleCategoryName } from "@/components/ArticleCards";
import JsonLd from "@/components/JsonLd";
import { completeOpenGraph } from "@/lib/seo-metadata";
import { absoluteUrl, breadcrumbStructuredData, imageStructuredData, siteUrl } from "@/lib/structured-data";
import { publicArticleCoverUrl } from "@/lib/article-cover";
import { scopedMediaPath } from "@/lib/site-instance";

type ContextualArticleLink = { href: string; label: string };

const sectionHeadingPattern = /^(?:第[一二三四五六七八九十百]+[章節]|[一二三四五六七八九十]+、|\d+[.、])\s*\S.{0,38}$/;

function isArticleSectionHeading(text: string) {
  const normalized = text.trim();
  return normalized.length <= 44 && sectionHeadingPattern.test(normalized) && !/[。！？]$/.test(normalized);
}

const contextualArticleLinks: Record<string, ContextualArticleLink[]> = {
  "public-wifi-safety-checklist": [
    { href: "/articles/forgot-sign-out-shared-computer", label: "用完共用電腦忘了登出，如何從其他裝置處理？" },
    { href: "/articles/qr-code-safety-before-opening", label: "掃描店內 QR Code 時如何核對網址？" },
  ],
  "qr-code-safety-before-opening": [
    { href: "/articles/suspicious-link-first-response", label: "已點可疑連結？依是否輸入資料或下載檔案處理" },
  ],
  "lock-screen-notification-privacy": [
    { href: "/articles/stop-live-location-sharing", label: "檢查並停止即時位置分享" },
    { href: "/articles/photo-sharing-privacy-checklist", label: "分享照片前，檢查畫面和定位資訊" },
  ],
  "intimate-image-threat-help-taiwan": [
    { href: "/articles/photo-sharing-privacy-checklist", label: "檢查照片中的定位、背景線索與分享對象" },
  ],
  "photo-sharing-privacy-checklist": [
    { href: "/articles/intimate-image-threat-help-taiwan", label: "有人威脅散布照片時，怎麼保留證據並尋求協助？" },
    { href: "/articles/stop-live-location-sharing", label: "除了照片定位，也要檢查手機是否還在分享即時位置" },
  ],
  "appointment-change-message-templates": [
    { href: "/articles/smooth-booking-master-guide", label: "送出改期訊息後，怎麼確認新時間和費用？" },
  ],
  "smooth-booking-master-guide": [
    { href: "/articles/appointment-change-message-templates", label: "改期、取消或遲到時，可直接改寫的通知範本" },
  ],
  "safety-and-privacy-guide": [
    { href: "/articles/intimate-image-threat-help-taiwan", label: "收到私密影像威脅時，如何保存紀錄與求助？" },
    { href: "/articles/lock-screen-notification-privacy", label: "如何隱藏手機鎖定畫面的訊息預覽？" },
  ],
  "booking-privacy-payment-safety-checklist": [
    { href: "/articles/service-quote-total-checklist", label: "核對報價，分清總費用和額外收費" },
    { href: "/articles/qr-code-safety-before-opening", label: "先看網址再決定是否開啟 QR Code 連結" },
  ],
  "forgot-sign-out-shared-computer": [
    { href: "/articles/public-wifi-safety-checklist", label: "外出使用公共 Wi-Fi，如何確認熱點與登入頁？" },
  ],
  "how-to-spot-fake-photos-and-scams": [
    { href: "/articles/delivery-tea-avoiding-traps", label: "外送茶如何避免踩雷？新手挑選與安全守則" },
    { href: "/articles/delivery-tea-booking-guide", label: "外送茶怎麼預約？線上挑選、流程與注意事項" },
    { href: "/articles/service-fee-terms-explained", label: "茶資與車資是什麼？預約費用術語說明" },
  ],
  "delivery-tea-avoiding-traps": [
    { href: "/articles/how-to-spot-fake-photos-and-scams", label: "假照片、點數卡與釣魚連結防詐檢查" },
  ],
  "delivery-tea-booking-guide": [
    { href: "/articles/how-to-spot-fake-photos-and-scams", label: "預約前先檢查假照片與常見詐騙警訊" },
  ],
  "service-fee-terms-explained": [
    { href: "/articles/how-to-spot-fake-photos-and-scams", label: "付款前必看的點數卡、保證金與轉帳防詐指南" },
  ],
  "first-time-fixed-location-guide": [
    { href: "/articles/how-to-spot-fake-photos-and-scams", label: "第一次預約前的照片、付款與個資安全檢查" },
  ],
  "thai-wash-vs-bubble-bath": [
    { href: "/articles/thai-wash-spa-experience-guide", label: "泰國洗是什麼？意思、常見流程與注意事項" },
    { href: "/articles/bubble-bath-luxury-sensory-guide", label: "泡泡浴是什麼？特色、流程與注意事項" },
  ],
  "thai-wash-spa-experience-guide": [
    { href: "/articles/thai-wash-vs-bubble-bath", label: "泰國洗與泡泡浴差在哪？水流、泡沫與環境比較" },
  ],
  "bubble-bath-luxury-sensory-guide": [
    { href: "/articles/thai-wash-vs-bubble-bath", label: "泡泡浴與泰國洗怎麼選？特色與流程比較" },
  ],
};

export const dynamicParams = true;
export const revalidate = 300;
export function generateStaticParams() { return articles.map((article) => ({ slug: article.slug })); }

async function findArticle(slug: string) {
  return await getPublishedArticle(slug) ?? articles.find((item) => item.slug === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [article, settings] = await Promise.all([findArticle(slug), getSiteSettings()]);
  if (!article) return {};
  const seoTitle = ("seo_title" in article && article.seo_title) || article.title;
  const coverPath = "cover_image_path" in article ? article.cover_image_path : undefined;
  const coverImage = publicArticleCoverUrl(article.slug, coverPath, scopedMediaPath("articles/covers/"))
    ?? (coverPath ? mediaUrl(coverPath) : undefined);
  return {
    title: seoTitle.includes(settings.brand.name) ? { absolute: seoTitle } : seoTitle,
    description: ("seo_description" in article && article.seo_description) || article.excerpt || "",
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: completeOpenGraph({
      url: `/articles/${article.slug}`,
      siteName: settings.brand.name,
      title: seoTitle,
      description: ("seo_description" in article && article.seo_description) || article.excerpt || "",
      image: coverImage,
      imageAlt: ("cover_image_alt" in article && article.cover_image_alt) || article.title,
      type: "article",
    }),
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [article, publishedArticles, settings, navigation] = await Promise.all([
    findArticle(slug),
    getPublishedArticleCards(),
    getSiteSettings(),
    getPublicNavigation(),
  ]);
  if (!article) notFound();
  const date = "published_at" in article && article.published_at ? article.published_at.slice(0, 10) : "date" in article ? article.date : "";
  const updatedDate = "updated_at" in article && article.updated_at ? article.updated_at.slice(0, 10) : date;
  const paragraphs = "content" in article ? articleParagraphs(article.content) : [];
  const sourceLinks = paragraphs.map(referenceUrl);
  const guide = guideByArticle.get(article.slug);
  const citations = [...new Set(sourceLinks.filter((url): url is string => Boolean(url)))];
  const categorySlug = "article_categories" in article && article.article_categories?.published ? article.article_categories.slug : undefined;
  const coverImage = "cover_image_path" in article ? article.cover_image_path : null;
  const publicCover = publicArticleCoverUrl(article.slug, coverImage, scopedMediaPath("articles/covers/"));
  const coverSrc = publicCover ?? (coverImage ? mediaUrl(coverImage) : undefined);
  const coverAlt = "cover_image_alt" in article ? article.cover_image_alt || article.title : article.title;
  const articleImages = "article_images" in article ? article.article_images ?? [] : [];
  const curated = Object.hasOwn(contextualArticleLinks, article.slug) ? contextualArticleLinks[article.slug] : [];
  const { contextualLinks, relatedArticles } = articleRecommendations(publishedArticles, article, curated);
  const categoryName = articleCategoryName(article as never);
  const articleUrl = absoluteUrl(`/articles/${article.slug}`);
  const cityLinks = navigation.regions.flatMap((region) => (region.cities ?? [])
    .filter((city) => city.published)
    .map((city) => ({ name: city.name, href: `/regions/${region.slug}/${city.slug}` })))
    .slice(0, 10);
  const imageData = coverSrc ? imageStructuredData(coverSrc, coverAlt) : undefined;
  const breadcrumbItems = [
    { name: "首頁", path: "/" },
    { name: "全部文章", path: "/articles" },
    ...(categorySlug ? [{ name: categoryName, path: `/articles/category/${categorySlug}` }] : []),
    { name: article.title, path: `/articles/${article.slug}` },
  ];
  const articleStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${articleUrl}#article`,
        headline: article.title,
        description: ("seo_description" in article && article.seo_description) || article.excerpt || undefined,
        articleSection: categoryName,
        citation: citations.length ? citations : undefined,
        datePublished: "published_at" in article ? article.published_at || undefined : article.date || undefined,
        dateModified: "updated_at" in article ? article.updated_at || article.published_at || undefined : article.date || undefined,
        mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
        url: articleUrl,
        inLanguage: "zh-Hant",
        author: { "@id": `${siteUrl}/#organization` },
        publisher: { "@id": `${siteUrl}/#organization` },
        image: imageData,
      },
      breadcrumbStructuredData(breadcrumbItems),
    ],
  };

  return (<><SiteHeader /><main className="article-page" id="main-content" tabIndex={-1}>
      <JsonLd data={articleStructuredData} />
      <article className="article-shell">
        <div className="article-breadcrumbs"><Link href="/">首頁</Link><span>/</span><Link href="/articles">全部文章</Link>{categorySlug && <><span>/</span><Link href={`/articles/category/${categorySlug}`}>{categoryName}</Link></>}</div>
        <p className="eyebrow">{categoryName}</p>
        <h1>{article.title}</h1>
        <div className="article-meta"><span>發布日期：{date}</span>{updatedDate && updatedDate !== date && <span>最後更新：{updatedDate}</span>}</div>
        <p className="article-lead">{article.excerpt}</p>
        <div className="article-author"><strong>{settings.brand.name}內容編輯團隊</strong><span>依公開資訊、網站流程與安全原則整理；重大內容變更會更新日期。</span></div>
        {coverSrc && <figure className="article-cover"><Image src={coverSrc} alt={coverAlt} fill unoptimized={Boolean(publicCover)} sizes="(max-width: 560px) calc(100vw - 50px), 740px" priority /></figure>}
        {"sections" in article
          ? article.sections.map(([heading, content]) => <section key={heading}><h2>{heading}</h2><p>{content}</p></section>)
          : paragraphs.map((paragraph, index) => (
            <section key={`${index}-${paragraph.slice(0, 12)}`}>
              {isArticleSectionHeading(paragraph) ? <h2>{paragraph}</h2> : (
                <p>{sourceLinks[index]
                  ? <a className={styles.inlineLink} href={sourceLinks[index]} rel="noreferrer">{paragraph}</a>
                  : paragraph}</p>
              )}
            </section>
          ))}
        {citations.length > 0 && <small className={styles.sourceNote}>
          原文連結核對：<time dateTime={sourceLinksCheckedOn}>{sourceLinksCheckedOn}</time>。
          {slug === "lock-screen-notification-privacy" && "iPhone 請在 Apple 手冊選取自己的 iOS 版本；Android 請比對手機品牌提供的通知選項。"}
        </small>}
        {articleImages.length > 0 && <section className="article-body-gallery" aria-label="文章圖片">
          {articleImages.map((image, index) => <figure key={image.id || `${image.storage_path}-${index}`}>
            <Image src={mediaUrl(image.storage_path)} alt={image.alt_text || `${article.title}文章圖片 ${index + 1}`} fill sizes="(max-width: 560px) calc(100vw - 50px), 740px" />
          </figure>)}
        </section>}
        {(guide || contextualLinks.length > 0) && <section className="article-context-links" aria-labelledby="article-context-links-title">
          <h2 id="article-context-links-title">相關指南</h2>
          <ul>
            {guide && <li><Link href={guide.href}>{guide.label}</Link></li>}
            {contextualLinks.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}
          </ul>
        </section>}
        <section className="article-city-links" aria-labelledby="article-city-links-title">
          <h2 id="article-city-links-title">瀏覽城市公開資訊</h2>
          <p>依實際所在地選擇城市；公開筆數不代表即時可安排，仍須透過正式聯絡方式確認。</p>
          <div>{cityLinks.map((city) => <Link href={city.href} key={city.href}>{city.name}</Link>)}</div>
          <Link className="article-guide-link" href="/guides/taiwan-region-directory">查看全台地區總覽 →</Link>
        </section>
        <div className="article-notice">本文為一般安全與資訊說明，不構成法律意見；實際活動請遵守所在地法規。</div>
        <div className="article-line-contact">
          <p>想進一步了解相關資訊？歡迎透過 LINE 與我們聯絡。</p>
          <a className="button primary" href={settings.brand.line_url} target="_blank" rel="noopener noreferrer">LINE 點選聯絡</a>
        </div>
        <div className="article-browse-actions">{categorySlug && <Link className="button secondary" href={`/articles/category/${categorySlug}`}>瀏覽同類文章</Link>}<Link className="button primary" href="/articles">瀏覽全部文章</Link></div>
      </article>
      {relatedArticles.length > 0 && <section className="article-related">
        <div className="article-related-heading"><p className="eyebrow">MORE ARTICLES</p><h2>延伸閱讀</h2><p>繼續瀏覽其他實用文章與注意事項。</p></div>
        <div className="article-related-grid">
          {relatedArticles.map((item) => <Link href={`/articles/${item.slug}`} key={item.slug}>
            <span>{articleCategoryName(item as never)}</span>
            <h3>{item.title}</h3>
            <p>{item.excerpt || "點擊查看完整文章內容與相關說明。"}</p>
            <strong>閱讀文章 →</strong>
          </Link>)}
        </div>
      </section>}
    </main></>);
}
