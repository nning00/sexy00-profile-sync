import { guideIndexModified, seoGuides } from "@/data/seo-guides";
import { publicCards } from "@/lib/article-recommendations";
import { getContentSettings, getPublicRegions, type CmsArticle } from "@/lib/cms";
import { publicCache } from "@/lib/public-cache";
import { sitemapSiteUrl, validSitemapDate } from "@/lib/sitemap-xml";
import { createPublicClient } from "@/lib/supabase/public";

const safeSlug = /^[a-z0-9][a-z0-9-]{0,179}$/;

export async function coreUrls() {
  const [content, regions, categories] = await Promise.all([
    getContentSettings(),
    getPublicRegions(),
    createPublicClient().from("article_categories").select("slug").eq("published", true).order("sort_order"),
  ]);
  if (categories.error) throw categories.error;
  const paths = [
    "/", "/articles", "/guides", "/privacy", "/terms",
    ...seoGuides.map(({ slug }) => "/guides/" + slug),
    ...content.services.filter(({ slug }) => safeSlug.test(slug) && !/^service-(one|two|three)$/.test(slug)).map(({ slug }) => "/services/" + slug),
    ...regions.flatMap(({ slug, cities }) => {
      const visible = (cities ?? []).filter((city) => city.published && safeSlug.test(city.slug));
      if (!safeSlug.test(slug) || !visible.length) return [];
      return ["/regions/" + slug, ...visible.map((city) => "/regions/" + slug + "/" + city.slug)];
    }),
    ...categories.data.filter(({ slug }) => safeSlug.test(slug)).map(({ slug }) => "/articles/category/" + slug),
  ];
  // Use actual editorial revisions, not build time or a profile sync timestamp.
  const revisions = new Map(seoGuides.map(({ slug, dateModified }) => ["/guides/" + slug, dateModified]));
  revisions.set("/guides", guideIndexModified);
  return paths.map((path) => ({
    url: sitemapSiteUrl + path,
    lastModified: validSitemapDate(revisions.get(path)),
  }));
}

// Don't fall back to demonstration articles or a query without category visibility.
type ArticleRow = Pick<CmsArticle, "slug" | "title" | "category_id" | "article_categories" | "updated_at" | "published_at">;
export const articleUrls = publicCache(async () => {
  const { data, error } = await createPublicClient().from("articles")
    .select("slug,title,category_id,article_categories(slug,published),updated_at,published_at")
    .eq("status", "published").order("sort_order").order("published_at", { ascending: false });
  if (error) throw error;
  return publicCards(data as unknown as ArticleRow[]).map(({ slug, updated_at, published_at }) => ({
    url: sitemapSiteUrl + "/articles/" + slug,
    lastModified: validSitemapDate(updated_at ?? published_at),
  }));
}, ["sitemap-public-articles"], { revalidate: 300, tags: ["articles", "article-categories"] });

export async function editorialUrls() {
  const [core, articles] = await Promise.all([coreUrls(), articleUrls()]);
  return [...core, ...articles];
}
