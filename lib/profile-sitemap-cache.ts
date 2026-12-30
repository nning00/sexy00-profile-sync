// Share only the final public XML, never a full CMS result. A separate
// namespace avoids collisions with ordinary fetches and older feed formats.
const key = "https://sexy00.cc/sitemap-profiles.xml";
const legacy = "https://sexy00.cc/sitemaps/profiles.xml";

export async function cachedProfileFeed(
  request: Request,
  render: () => Promise<Response>,
  wait: (job: Promise<void>) => void,
  open: () => Promise<Pick<Cache, "match" | "put">> = () => caches.open("sexy00-profile-xml-v1"),
) {
  if (request.method !== "GET" || (request.url !== key && request.url !== legacy) ||
      ["authorization", "cookie", "range", "rsc", "next-router-state-tree"].some(h => request.headers.has(h))) {
    return render();
  }

  let cache;
  try {
    cache = await open();
    const hit = await cache.match(key);
    if (hit) {
      const response = new Response(hit.body, hit);
      response.headers.set("X-Sitemap-Cache", "HIT");
      return response;
    }
  } catch {
    // Cache availability must never determine feed availability.
    return render();
  }
  const response = await render();
  if (response.status !== 200 || !response.headers.get("content-type")?.startsWith("application/xml") ||
      response.headers.has("set-cookie") || !/^public,/.test(response.headers.get("cache-control") ?? "")) {
    return response;
  }
  const copy = response.clone();
  copy.headers.set("Cache-Control", "public, max-age=120, must-revalidate");
  copy.headers.delete("Server-Timing");
  wait(cache.put(key, copy).catch(() => undefined));
  return response;
}
