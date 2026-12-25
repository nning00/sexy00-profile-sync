// Count only public routes. Keep the editorial filter, never arbitrary queries or fragments.
export function publicPagePath(pathname: string, view: string | null) {
  if (pathname !== "/" && !/^\/(articles|regions|profiles|services|guides|privacy|terms)(?:\/|$)/.test(pathname)) return null;
  return pathname === "/articles" && view === "featured" ? "/articles?view=featured" : pathname;
}

function safeReferrer(value: string, origin: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    if (url.origin !== origin) return url.origin + "/";
    const path = publicPagePath(url.pathname, url.searchParams.get("view"));
    return path ? origin + path : "";
  } catch {
    return "";
  }
}

export function createPublicAnalytics(measurementId: string, gtag: (...args: unknown[]) => void) {
  let started = false;
  let current: { page_path: string; page_location: string; page_referrer: string; page_title: string } | null = null;
  return {
    view(page: string, origin: string, title: string, referrer: string) {
      if (current?.page_path === page) return;
      current = {
        page_path: page,
        page_location: origin + page,
        page_referrer: current?.page_location ?? (started ? "" : safeReferrer(referrer, origin)),
        page_title: title,
      };
      if (!started) gtag("js", new Date());
      gtag("set", current);
      if (!started) {
        gtag("config", measurementId, { send_page_view: false });
        started = true;
      }
      gtag("event", "page_view", current);
    },
    leave() {
      current = null;
    },
    lineClick(href: string) {
      if (!current) return;
      let url: URL;
      try {
        url = new URL(href);
      } catch {
        return;
      }
      if (url.protocol !== "https:" || url.username || url.password || url.port) return;
      if (url.hostname !== "line.me" && url.hostname !== "lin.ee") return;
      gtag("event", "line_click", { ...current, link_domain: url.hostname });
    },
  };
}
