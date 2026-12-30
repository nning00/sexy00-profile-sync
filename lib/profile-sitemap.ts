import { getPublishedProfiles } from "@/lib/cms";
import { sitemapProfiles } from "@/lib/profile-indexing";
import { sitemapSiteUrl, validSitemapDate } from "@/lib/sitemap-xml";

// Both the root and legacy feeds use the same, ordered, public selection.
export async function profileUrls() {
  return sitemapProfiles(await getPublishedProfiles()).map(({ slug, updated_at }) => ({
    url: sitemapSiteUrl + "/profiles/" + slug,
    lastModified: validSitemapDate(updated_at),
  }));
}
