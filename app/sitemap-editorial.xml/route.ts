import { seoGuides } from "@/data/seo-guides";
import { publicCards } from "@/lib/article-recommendations";
import { getPublicRegions, getPublishedArticleCards } from "@/lib/cms";
import { sitemapSiteUrl, urlSetResponse, validSitemapDate } from "@/lib/sitemap-xml";

export const revalidate = 3600;

// A small root-level URL set for direct discovery alongside the existing index.
// Only public reading paths; no profile queries, filters or inferred timestamps.
export async function GET() {
  const [articles, regions] = await Promise.all([getPublishedArticleCards(), getPublicRegions()]);
  const paths = [
    "/", "/articles", "/guides",
    ...seoGuides.map(({ slug }) => `/guides/${slug}`),
    ...regions.filter((region) => region.cities?.some((city) => city.published)).flatMap((region) => [
      `/regions/${region.slug}`,
      ...(region.cities ?? []).filter((city) => city.published).map((city) => `/regions/${region.slug}/${city.slug}`),
    ]),
  ];
  return urlSetResponse([
    ...paths.map((path) => ({ url: sitemapSiteUrl + path })),
    ...publicCards(articles).map(({ slug, updated_at, published_at }) => ({
      url: `${sitemapSiteUrl}/articles/${slug}`,
      lastModified: validSitemapDate(updated_at ?? published_at),
    })),
  ]);
}
