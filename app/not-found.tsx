import Link from "next/link";
import GuideShortcuts from "@/components/GuideShortcuts";
import SiteHeader from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="missing-page" id="main-content" tabIndex={-1}>
        <p className="eyebrow">404</p>
        <h1>找不到這個頁面</h1>
        <p>網址可能有誤，或內容已下架。你可以重新選擇城市，或從指南繼續瀏覽。</p>
        <GuideShortcuts />
        <div className="missing-actions">
          <Link className="button primary" href="/guides/taiwan-region-directory#cities">直接查找縣市</Link>
          <Link className="button secondary" href="/articles">瀏覽全部文章</Link>
          <Link className="button secondary" href="/">返回首頁</Link>
        </div>
      </main>
    </>
  );
}
