import type { Metadata } from "next";
import FloatingLine from "@/components/FloatingLine";
import SiteFooter from "@/components/SiteFooter";
import PageUtilities from "@/components/PageUtilities";
import SkipToContent from "@/components/SkipToContent";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import JsonLd from "@/components/JsonLd";
import { getPublicNavigation, getSiteSettings, mediaUrl } from "@/lib/cms";
import { completeOpenGraph } from "@/lib/seo-metadata";
import { homeCopy } from "@/lib/home-editorial";
import { absoluteUrl, siteUrl } from "@/lib/structured-data";
import "./site.css";

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL;
const naturalDefaultDescription = "定點茶和外送茶差在哪裡？查詢台北、台中、高雄等全台城市資訊，對照交通費與報價範例，了解預約前該問的問題、個資保護和常見付款警訊。";

function metadataDescription(value: string | undefined) {
  const description = value?.trim() ?? "";
  const words = description.split(/\s+/).filter(Boolean);
  const looksLikeKeywordList = words.length >= 8 && !/[，。！？；、,.!?]/.test(description);
  return !description || looksLikeKeywordList ? naturalDefaultDescription : description;
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const faviconUrl = mediaUrl(settings.brand.favicon_image);
  const title = homeCopy("title", settings.seo.default_title);
  const description = metadataDescription(settings.seo.default_description);
  return {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s｜${settings.brand.name}` },
  description,
  alternates: { canonical: "/" },
  keywords: [settings.brand.name, "服務介紹", "預約指南", "常見問題", "台灣"],
  authors: [{ name: settings.brand.name }],
  creator: settings.brand.name,
  applicationName: settings.brand.name,
  icons: {
    icon: [{ url: faviconUrl }],
    shortcut: faviconUrl,
    apple: faviconUrl,
  },
  formatDetection: { telephone: false },
  openGraph: completeOpenGraph({
    url: "/",
    siteName: settings.brand.name,
    title,
    description,
    image: mediaUrl(settings.homepage.hero_image),
    imageAlt: `${settings.brand.name}形象照`,
  }),
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [mediaUrl(settings.homepage.hero_image)],
  },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Every rendered layout already needs the footer navigation. Start it with
  // settings instead of waiting for the footer to render after the layout.
  const [settings] = await Promise.all([getSiteSettings(), getPublicNavigation()]);
  const logoUrl = absoluteUrl(mediaUrl(settings.brand.logo_image));
  const organizationId = `${siteUrl}/#organization`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: settings.brand.name,
        url: siteUrl,
        logo: { "@type": "ImageObject", url: logoUrl, contentUrl: logoUrl, caption: `${settings.brand.name} Logo` },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: settings.brand.name,
        inLanguage: "zh-Hant",
        publisher: { "@id": organizationId },
      },
    ],
  };
  return (
    <html lang="zh-Hant" data-scroll-behavior="smooth">
      {supabaseOrigin && <head>
        <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={supabaseOrigin} />
      </head>}
      <body>
        <JsonLd data={structuredData} />
        <GoogleAnalytics measurementId={gaMeasurementId} />
        <SkipToContent />
        {children}
        <PageUtilities />
        <SiteFooter />
        <FloatingLine />
      </body>
    </html>
  );
}

