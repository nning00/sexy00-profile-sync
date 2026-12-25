"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { createPublicAnalytics, publicPagePath } from "@/lib/public-analytics";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

export default function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) return null;
  return <Suspense fallback={null}>
    <PublicAnalytics key={measurementId} measurementId={measurementId} />
  </Suspense>;
}

function PublicAnalytics({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const page = publicPagePath(pathname, search.get("view"));
  const tracker = useRef<ReturnType<typeof createPublicAnalytics> | null>(null);
  const paused = useRef(false);

  useEffect(() => {
    const disableKey = `ga-disable-${measurementId}` as const;
    if (!page) {
      // A tag loaded on a public page can survive client-side navigation.
      if (tracker.current && !window[disableKey]) {
        window[disableKey] = true;
        paused.current = true;
      }
      tracker.current?.leave();
      return;
    }
    if (paused.current) {
      delete window[disableKey];
      paused.current = false;
    }
    if (window[disableKey]) return;

    // Queue config and the first view even if gtag.js is still downloading.
    window.dataLayer ??= [];
    window.gtag ??= function gtag() {
      // The Google tag consumes the arguments object, not a rest array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
    const analytics = tracker.current ??= createPublicAnalytics(measurementId, window.gtag);
    analytics.view(page, window.location.origin, document.title, document.referrer);
    const trackLineClick = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (anchor) analytics.lineClick(anchor.href);
    };
    document.addEventListener("click", trackLineClick, true);
    return () => document.removeEventListener("click", trackLineClick, true);
  }, [measurementId, page]);

  if (!page) return null;
  return <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />;
}
