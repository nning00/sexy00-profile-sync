import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import { guideIndexModified, seoGuides } from "@/data/seo-guides";
import { completeOpenGraph } from "@/lib/seo-metadata";
import { absoluteUrl, breadcrumbStructuredData } from "@/lib/structured-data";

const title = "預約與地區完整指南";
const description = "看懂定點茶和外送茶的差別、核對費用明細、按目的地查詢縣市，或用模擬對話辨識付款風險。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guides" },
  openGraph: completeOpenGraph({ url: "/guides", title, description }),
};

export default function GuidesPage() {
  const listData = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbStructuredData([{ name: "首頁", path: "/" }, { name: "完整指南", path: "/guides" }]),
      { "@type": "ItemList", name: title, numberOfItems: seoGuides.length, itemListElement: seoGuides.map((guide, index) => ({ "@type": "ListItem", position: index + 1, name: guide.title, url: absoluteUrl(`/guides/${guide.slug}`) })) },
    ],
  };
  return <><SiteHeader /><main className="guide-index" id="main-content" tabIndex={-1}>
    <JsonLd data={listData} />
    <header>
      <p className="eyebrow">實用指南 · <time dateTime={guideIndexModified}>{guideIndexModified.slice(0, 10)} 更新</time></p>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
    <div className="guide-index-grid">
      {seoGuides.map((guide, index) => (
        <Link href={`/guides/${guide.slug}`} key={guide.slug}>
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <p>{guide.eyebrow}</p>
          <h2>{guide.title}</h2>
          <small>{guide.teaser}</small>
          <strong>閱讀指南 <span aria-hidden="true">→</span></strong>
        </Link>
      ))}
    </div>
  </main></>;
}
