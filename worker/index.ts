import { legacyIconDestination } from "../lib/legacy-icon-path";
import handler from "vinext/server/fetch-handler";
import { withRequestPerformance } from "../lib/request-performance";
import { cachedProfileFeed } from "../lib/profile-sitemap-cache";
import { triggerProfileSync } from "./profile-sync-trigger.mjs";

const PUBLIC_HTML_CACHE_CONTROL = "public, max-age=0, s-maxage=300, stale-while-revalidate=600";
const CANONICAL_HOST = "sexy00.cc";

function withPublicHeaders(response: Response, request: Request) {
  const headers = new Headers(response.headers);
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  const url = new URL(request.url);
  const isPublicPage = !url.pathname.startsWith("/admin") && !url.pathname.startsWith("/api");
  const isHtml = headers.get("content-type")?.toLowerCase().includes("text/html");
  if ((request.method === "GET" || request.method === "HEAD") && isPublicPage && isHtml && !headers.has("set-cookie")) {
    headers.set("Cache-Control", response.status === 200 ? PUBLIC_HTML_CACHE_CONTROL : "no-store");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

const worker = {
  async scheduled(controller: ScheduledController, env: Cloudflare.Env, ctx: ExecutionContext) {
    ctx.waitUntil(triggerProfileSync(controller, env).then(result => {
      console.log(JSON.stringify(result));
    }).catch(() => {
      console.error(JSON.stringify({ site: "sexy00.cc", status: "trigger-failed" }));
      throw new Error("sexy00 scheduled trigger failed; no direct data writes");
    }));
  },
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const requestUrl = new URL(request.url);
    const legacy = legacyIconDestination(requestUrl.pathname, request.method);
    if (legacy && (requestUrl.hostname === CANONICAL_HOST || requestUrl.hostname === "www.sexy00.cc")) {
      return Response.redirect("https://sexy00.cc" + legacy + requestUrl.search, 308);
    }
    if (requestUrl.hostname === "www.sexy00.cc" || (requestUrl.hostname === CANONICAL_HOST && requestUrl.protocol !== "https:")) {
      requestUrl.protocol = "https:";
      requestUrl.hostname = CANONICAL_HOST;
      return Response.redirect(requestUrl.toString(), 308);
    }
    const timed = (request.method === "GET" || request.method === "HEAD") &&
      (!requestUrl.pathname.startsWith("/admin") && !requestUrl.pathname.startsWith("/api") || requestUrl.pathname === "/api/health");
    const response = timed
      ? await withRequestPerformance(() => cachedProfileFeed(request, () => handler.fetch(request, env, ctx), job => ctx.waitUntil(job)))
      : await handler.fetch(request, env, ctx);
    return withPublicHeaders(response, request);
  },
};

export default worker;

