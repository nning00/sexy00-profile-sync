import BrandMark from "@/components/BrandMark";
import OptimizedMediaImage from "@/components/OptimizedMediaImage";
import Link from "next/link";
import AgeGate from "@/components/AgeGate";
import RegionNav from "@/components/RegionNav";
import MobileMenu from "@/components/MobileMenu";
import { getHomepageData, mediaUrl, serviceMediaUrl } from "@/lib/cms";
import ArticleCards from "@/components/ArticleCards";
import GuideShortcuts from "@/components/GuideShortcuts";
import JsonLd from "@/components/JsonLd";
import { regions as fallbackRegions } from "@/data/regions";
import type { CSSProperties } from "react";
import { mediaVariantUrl } from "@/lib/media-image";
import { homeCopy, homePaymentNote } from "@/lib/home-editorial";

const fallbackFaqs = [
  { question: "如何進行預約諮詢？", answer: "請點選網站上的 LINE 按鈕，簡單說明希望了解的內容、日期與方便聯絡的時間。我們會透過 LINE 回覆並確認後續流程。" },
  { question: "網站提供哪些服務？", answer: "本站提供成人形象展示、合法的外出陪伴、定點會面與預約諮詢，不提供或安排任何違法服務。實際內容與界線皆須在預約前清楚確認。" },
  { question: "我的聯絡資料會被公開嗎？", answer: "不會。聯絡內容僅用於回覆諮詢與行程確認。我們不會在未經同意的情況下公開或任意分享你的個人資料。" },
  { question: "臨時需要更改或取消怎麼辦？", answer: "請儘早透過原本的 LINE 對話告知。實際變更與取消方式會依雙方預約時確認的內容處理。" },
  { question: "未滿 18 歲可以瀏覽或聯絡嗎？", answer: "不可以。本網站及相關諮詢僅限年滿 18 歲的成年人，未滿 18 歲請立即離開網站。" },
];

export default async function Home() {
  const { settings, content, navigation, publishedArticles } = await getHomepageData();
  const featuredArticles = publishedArticles.filter((item) => item.is_featured).sort((a,b) => (a.featured_order ?? 0) - (b.featured_order ?? 0)).slice(0, 3);
  const faqItems = content.faqs.length ? content.faqs : fallbackFaqs;
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
  const quickRegionSource = navigation.regions.length ? navigation.regions : fallbackRegions;
  const quickRegions = quickRegionSource.slice(0, 4).map((region) => ({
    name: region.name,
    href: `/regions/${encodeURIComponent(region.slug)}`,
  }));
  const heroDesktopSource = mediaUrl(settings.homepage.hero_image);
  const heroMobileSource = mediaUrl(settings.homepage.hero_image_mobile);
  const heroDesktop = mediaVariantUrl(heroDesktopSource, 1200, 75);
  const heroDesktopSmall = mediaVariantUrl(heroDesktopSource, 828, 75);
  const heroMobile = mediaVariantUrl(heroMobileSource, 828, 75);
  const heroMobileSmall = mediaVariantUrl(heroMobileSource, 640, 75);
  const contactTitleBreak = settings.homepage.contact_title.indexOf("開始約會");
  return (
    <main className="home-page">
      <JsonLd data={faqStructuredData} />
      <link rel="preload" as="image" href={heroMobile} media="(max-width: 700px)" fetchPriority="high" />
      <link rel="preload" as="image" href={heroDesktop} media="(min-width: 701px)" fetchPriority="high" />
      <AgeGate />
      <header className="site-header home-header">
        <MobileMenu />
        <Link className="brand" href="/" aria-label={`${settings.brand.name}首頁`}>
          <BrandMark />
          <span>{settings.brand.name}</span>
        </Link>
        <nav aria-label="主要選單">
          <a href="#about">{settings.navigation.about}</a>
          <a href="#services">{settings.navigation.services}</a>
          <a href="#gallery">{settings.navigation.gallery}</a>
          <a href="#faq">{settings.navigation.faq}</a>
          <a className="nav-cta" href={settings.brand.line_url} target="_blank" rel="noopener noreferrer">{settings.navigation.line_cta}</a>
        </nav>
      </header>
      <RegionNav navigation={navigation} settings={settings} />

      <section className="hero" id="top">
        <div className="hero-sun" aria-hidden="true" />
        <div className="hero-copy" id="main-content" tabIndex={-1}>
          <h1>{homeCopy("heading", settings.homepage.hero_title)}</h1>
          <p className="hero-text">{homeCopy("summary", settings.homepage.hero_text)}</p>
          <div className="hero-actions">
            <a className="button primary" href={settings.brand.line_url} target="_blank" rel="noopener noreferrer">{settings.homepage.hero_primary_cta}<span aria-hidden="true">↗</span></a>
            <a className="hero-text-link" href="#gallery">瀏覽形象內容 <span aria-hidden="true">↓</span></a>
          </div>
          <p className="adult-note">{settings.homepage.adult_note}</p>
        </div>
        <div className="hero-photo">
          <picture>
            <source media="(min-width: 701px)" srcSet={`${heroDesktopSmall} 828w, ${heroDesktop} 1200w`} sizes="100vw" />
            <img
              src={heroMobile}
              srcSet={`${heroMobileSmall} 640w, ${heroMobile} 828w`}
              sizes="100vw"
              alt={settings.homepage.hero_image_alt}
              width="800"
              height="1000"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              style={{
                "--hero-position-desktop": settings.homepage.hero_image_position_desktop,
                "--hero-position-mobile": settings.homepage.hero_image_position_mobile,
              } as CSSProperties}
            />
          </picture>
        </div>
        <div className="hero-overlay" aria-hidden="true" />
      </section>

      <nav className="quick-regions" aria-label="熱門地區快速入口">
        <strong>熱門地區</strong>
        {quickRegions.map((region) => <Link href={region.href} prefetch={false} key={region.href}>{region.name}</Link>)}
      </nav>

      <section className="intro section" id="about">
        <div className="intro-title">
          <h2>{homeCopy("introTitle", settings.homepage.intro_title)}</h2>
        </div>
        <div className="intro-copy">
          <p>{homeCopy("intro", settings.homepage.intro_text)}</p>
          <p>{homePaymentNote(settings.homepage.intro_legal_text)}</p>
          <nav aria-label="初次查詢" className="intro-reading">
            <Link href="/guides/taiwan-region-directory">查縣市與車站</Link>
            <Link href="/guides/booking-safety-guide">辨認付款警訊</Link>
            <a href="#services">了解服務方式 <span aria-hidden="true">→</span></a>
          </nav>
        </div>
      </section>

      <section className="gallery-section section" id="gallery">
        <div className="section-heading gallery-heading">
          <div><h2>{homeCopy("galleryTitle", settings.gallery.title)}</h2></div>
          <p>{homeCopy("galleryIntro", settings.gallery.description)}</p>
        </div>
        <div className="gallery-grid">
          {settings.gallery.images.map((image, index) => {
            const imageUrl = mediaUrl(image.src);
            return (
              <figure className={`gallery-item item-${index + 1}`} key={`${index}-${image.src}`}>
                <OptimizedMediaImage src={imageUrl} alt={image.alt} width={900} height={1200} sizes="(max-width: 700px) 50vw, 33vw" quality={62} />
              </figure>
            )
          })}
        </div>
      </section>

      <section className="services section" id="services">
        <div className="section-heading">
          <h2>{settings.homepage.services_title}</h2>
          <p>{settings.homepage.services_description}</p>
        </div>
        <div className="service-grid">
          {content.services.map((service, index) => (
            <article className="service-card" key={service.slug}>
              <Link className="service-image" href={`/services/${service.slug}`}>
                <OptimizedMediaImage src={serviceMediaUrl(service.image, settings.gallery.images[index % Math.max(settings.gallery.images.length, 1)]?.src ?? settings.homepage.hero_image)} alt={`${service.title}形象照`} fill fallbackWidth={480} sizes="(max-width: 560px) 33vw, 33vw" quality={62} style={{ objectPosition: service.image_position }} />
              </Link>
              <div className="service-body">
                <span>{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <Link href={`/services/${service.slug}`}>查看完整介紹 <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
        <GuideShortcuts />
      </section>

      <section className="promise section">
        <div className="promise-image">
          <OptimizedMediaImage src={mediaUrl(settings.homepage.promise_image)} alt={settings.homepage.promise_image_alt} width={1200} height={900} sizes="(max-width: 800px) 100vw, 50vw" quality={62} style={{ "--promise-position-desktop": settings.homepage.promise_image_position_desktop, "--promise-position-mobile": settings.homepage.promise_image_position_mobile } as CSSProperties} />
        </div>
        <div className="promise-overlay" aria-hidden="true" />
        <div className="promise-copy">
          <h2>{settings.homepage.promise_title}</h2>
          <ul>
            <li><span>01</span><div><strong>{settings.homepage.promise_one_title}</strong><p>{settings.homepage.promise_one_text}</p></div></li>
            <li><span>02</span><div><strong>{settings.homepage.promise_two_title}</strong><p>{settings.homepage.promise_two_text}</p></div></li>
            <li><span>03</span><div><strong>{settings.homepage.promise_three_title}</strong><p>{settings.homepage.promise_three_text}</p></div></li>
          </ul>
        </div>
      </section>

      <section className="home-articles section" id="articles">
        <div className="section-heading centered"><h2>{settings.navigation.hot_articles}</h2><p>精選實用指南與最新內容，也可以依分類瀏覽完整文章。</p></div>
        <ArticleCards articles={featuredArticles.length ? featuredArticles : publishedArticles.slice(0, 3)} />
        <div className="home-articles-action"><Link className="button secondary" href="/articles">瀏覽全部文章</Link></div>
      </section>

      <section className="faq section" id="faq">
        <div className="section-heading centered">
          <h2>{settings.homepage.faq_title}</h2>
          <p>{settings.homepage.faq_description}</p>
        </div>
        <div className="faq-list">
          {faqItems.map((faq, index) => (
            <details key={faq.question} open={index === 0}>
              <summary>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{faq.question}</strong>
                <i aria-hidden="true">+</i>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="contact section" id="contact">
        <h2>
          {contactTitleBreak > 0 ? (
            <>
              {settings.homepage.contact_title.slice(0, contactTitleBreak)}
              <br />
              {settings.homepage.contact_title.slice(contactTitleBreak)}
            </>
          ) : settings.homepage.contact_title}
        </h2>
        <p>{settings.homepage.contact_text}</p>
        <a className="button primary" href={settings.brand.line_url} target="_blank" rel="noopener noreferrer">{content.labels.line_cta}</a>
      </section>

    </main>
  );
}

