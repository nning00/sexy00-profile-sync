import { coreUrls } from "@/lib/editorial-sitemap";
import { serveUrlSet } from "@/lib/sitemap-xml";

export const revalidate = 300;

export function GET() {
  return serveUrlSet(coreUrls);
}
