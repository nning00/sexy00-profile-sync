import { getPublishedProfiles } from "@/lib/cms";
import { isIndexableProfile, profileSeoFingerprint } from "@/lib/profile-indexing";
import { sitemapSiteUrl, validSitemapDate } from "@/lib/sitemap-xml";

// Read-only; keep existing URL selection and order. No demo fallback during a CMS outage.
export async function profileUrls() {
  const seen = new Set<string>();
  return (await getPublishedProfiles()).filter((profile) => {
    if (!isIndexableProfile(profile)) return false;
    const key = profileSeoFingerprint(profile);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(({ slug, updated_at }) => ({
    url: sitemapSiteUrl + "/profiles/" + slug,
    lastModified: validSitemapDate(updated_at),
  }));
}
