import { CHECKLIST_ITEMS, REPO_URL, SITE_URL, STUDIO_URL } from "./calculator"

export type MiqyasRouteKey = "home" | "checklist" | "about"

export interface FaqEntry {
  id: string
  qEn: string
  aEn: string
  qAr: string
  aAr: string
}

export interface MiqyasSeoOptions {
  routeKey: MiqyasRouteKey
  isAr: boolean
  title: string
  description: string
  keywords: string
  path: string
  ogImageAlt: string
}

const DEFAULT_ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"

export const MIQYAS_FAQS: FaqEntry[] = [
  {
    id: "server-audit",
    qEn: "How does Miqyas audit any public website without browser CORS blocks?",
    aEn: "Miqyas submits the target URL to its Nitro server route (/api/audit), blocks private IP ranges against SSRF, and inspects live HTTP headers, HTML payload size, <title>, meta description, canonicals, Schema.org JSON-LD, and Arabic RTL readiness directly from the server.",
    qAr: "كيف يفحص مقياس أي موقع عام دون قيود CORS في المتصفح؟",
    aAr: "يرسل مقياس الرابط إلى نقطة الفحص على الخادم (/api/audit) مع منع عناوين الشبكات الداخلية لحماية SSRF، ثم يقرأ ترويسات HTTP وحجم HTML ووسوم السيو وبيانات Schema.org ودعم RTL مباشرة من الخادم."
  },
  {
    id: "budget-model",
    qEn: "How does the 4G and 3G performance budget calculator estimate transfer and CPU time?",
    aEn: "The calculator sums HTML, JavaScript, CSS, image, and third-party weights against the selected Fiber/Wi-Fi (25 Mbps), 4G (8 Mbps), or 3G (1.5 Mbps) round-trip latency and models main-thread JS parsing cost so teams can spot sluggish Interaction to Next Paint (INP) risk early.",
    qAr: "كيف تحسب أداة الميزانية زمن التحميل والمعالجة على شبكات 4G و3G؟",
    aAr: "تجمع الحاسبة أوزان HTML وJS وCSS والصور والوسائط الخارجية مقارنة بسرعة الشبكة وزمن الاستجابة RTT، ثم تقدّر زمن المعالجة على الخيط الرئيسي للكشف المبكر عن بطء استجابة الصفحة INP."
  },
  {
    id: "seo-rtl-checklist",
    qEn: "What technical checks are covered in the Bilingual SEO and RTL readiness list?",
    aEn: "It verifies initial SSR HTML completeness, unique localized titles and descriptions, single canonicals, bidirectional hreflang alternates, robots.txt AI crawler allowances, XML sitemaps, 1200x630 raster OpenGraph cards, logical RTL CSS, and valid Schema.org JSON-LD.",
    qAr: "ما أبرز الفحوصات في قائمة التحقق من السيو التقني واللغة العربية RTL؟",
    aAr: "تشمل اكتمال HTML من الخادم، وعناوين ووصفاً فريداً لكل لغة، ورابط canonical واحد، وتكافؤ hreflang، وإعدادات robots.txt وخرائط الموقع، وصور OpenGraph، والتنسيق المنطقي RTL، وبيانات Schema.org."
  }
]

export function resolveMiqyasOgImage(routeKey: MiqyasRouteKey, isAr: boolean): string {
  if (isAr && routeKey === "home") {
    return `${SITE_URL}/images/og-ar.jpg`
  }
  if (routeKey === "checklist") {
    return `${SITE_URL}/images/og-checklist.jpg`
  }
  if (routeKey === "about") {
    return `${SITE_URL}/images/og-about.jpg`
  }
  return `${SITE_URL}/images/og-home.jpg`
}

function getFaqSchema(isAr: boolean) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: isAr ? "ar" : "en",
    mainEntity: MIQYAS_FAQS.map((item) => ({
      "@type": "Question",
      name: isAr ? item.qAr : item.qEn,
      acceptedAnswer: {
        "@type": "Answer",
        text: isAr ? item.aAr : item.aEn
      }
    }))
  }
}

function getMiqyasSchemas(routeKey: MiqyasRouteKey, isAr: boolean): Array<Record<string, unknown>> {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Miqyas Web Vitals",
    url: SITE_URL,
    parentOrganization: {
      "@type": "Organization",
      name: "Ruxio",
      url: STUDIO_URL
    },
    sameAs: [REPO_URL, STUDIO_URL]
  }

  if (routeKey === "checklist") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: isAr ? "قائمة إطلاق السيو التقني ودعم RTL" : "Technical SEO & Arabic RTL Launch Readiness Audit",
        description: isAr
          ? "خطوات التحقق من اكتمال السيو التقني وبيانات Schema.org ودعم اللغة العربية RTL قبل النشر."
          : "Launch readiness checklist covering SSR HTML, metadata, Schema.org JSON-LD, and bilingual RTL layout verification.",
        step: CHECKLIST_ITEMS.map((item, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: isAr ? item.titleAr : item.titleEn,
          text: isAr ? item.whyAr : item.whyEn
        }))
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: isAr ? "الرئيسية" : "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: isAr ? "قائمة السيو" : "SEO Checklist",
            item: `${SITE_URL}${isAr ? "/ar/checklist" : "/checklist"}`
          }
        ]
      }
    ]
  }

  if (routeKey === "about") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: isAr ? "منهجية مقياس الأداء" : "Methodology | Miqyas Web Vitals",
        url: `${SITE_URL}${isAr ? "/ar/about" : "/about"}`,
        mainEntity: { "@id": `${SITE_URL}/#organization` }
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: isAr ? "الرئيسية" : "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: isAr ? "المنهجية" : "Methodology",
            item: `${SITE_URL}${isAr ? "/ar/about" : "/about"}`
          }
        ]
      }
    ]
  }

  return [
    organization,
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Miqyas Web Vitals",
      url: SITE_URL,
      inLanguage: ["en", "ar"],
      publisher: { "@id": `${SITE_URL}/#organization` }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Miqyas Web Vitals & Live SEO Auditor",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      url: SITE_URL,
      codeRepository: REPO_URL,
      inLanguage: ["en", "ar"],
      author: { "@id": `${SITE_URL}/#organization` },
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
    },
    getFaqSchema(isAr)
  ]
}

export function resolveMiqyasFontPreloads(isAr: boolean) {
  const fonts = isAr
    ? [
        "/fonts/ibm-plex-sans-arabic-ar-400.woff2",
        "/fonts/ibm-plex-sans-arabic-ar-600.woff2",
        "/fonts/ibm-plex-sans-arabic-ar-700.woff2",
        "/fonts/space-grotesk-latin.woff2"
      ]
    : ["/fonts/space-grotesk-latin.woff2"]

  return fonts.map((href) => ({
    rel: "preload",
    href,
    as: "font",
    type: "font/woff2",
    crossorigin: "anonymous"
  }))
}

export function buildMiqyasSeo(options: MiqyasSeoOptions) {
  const cleanPath = options.path === "/" ? "" : options.path
  const ogUrl = `${SITE_URL}${cleanPath}`
  const ogImage = resolveMiqyasOgImage(options.routeKey, options.isAr)

  return {
    seoMeta: {
      title: options.title,
      description: options.description,
      keywords: options.keywords,
      robots: DEFAULT_ROBOTS,
      ogTitle: options.title,
      ogDescription: options.description,
      ogUrl,
      ogType: "website" as const,
      ogSiteName: "Miqyas Web Vitals",
      ogLocale: options.isAr ? "ar_AR" : "en_US",
      ogImage,
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageAlt: options.ogImageAlt,
      twitterCard: "summary_large_image" as const,
      twitterTitle: options.title,
      twitterDescription: options.description,
      twitterImage: ogImage,
      twitterImageAlt: options.ogImageAlt,
      author: "Mahmoud Abdelrahman — Ruxio Studio"
    },
    head: {
      link: resolveMiqyasFontPreloads(options.isAr),
      meta: [
        { name: "googlebot", content: DEFAULT_ROBOTS },
        { name: "bingbot", content: DEFAULT_ROBOTS }
      ],
      script: [
        {
          type: "application/ld+json",
          innerHTML: JSON.stringify(getMiqyasSchemas(options.routeKey, options.isAr))
        }
      ]
    }
  }
}
