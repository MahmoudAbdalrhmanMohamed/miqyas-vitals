export interface NetworkProfile {
  id: "wifi" | "4g" | "3g"
  mbps: number
  rttMs: number
  labelEn: string
  labelAr: string
}

export interface ChecklistItem {
  id: string
  categoryEn: string
  categoryAr: string
  titleEn: string
  titleAr: string
  whyEn: string
  whyAr: string
}

export const SITE_URL = "https://miqyas-vitals.vercel.app"
export const REPO_URL = "https://github.com/MahmoudAbdalrhmanMohamed/miqyas-vitals"
export const STUDIO_URL = "https://ruxio-site.vercel.app"

export const NETWORK_PROFILES: NetworkProfile[] = [
  { id: "wifi", mbps: 25, rttMs: 20, labelEn: "Fiber / Wi-Fi (25 Mbps)", labelAr: "واي فاي سريع (25 ميجابت)" },
  { id: "4g", mbps: 8, rttMs: 65, labelEn: "Typical Mobile 4G (8 Mbps)", labelAr: "اتصال جوال 4G (8 ميجابت)" },
  { id: "3g", mbps: 1.5, rttMs: 220, labelEn: "Slow 3G Mobile (1.5 Mbps)", labelAr: "شبكة 3G ضعيفة (1.5 ميجابت)" }
]

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: "server-html",
    categoryEn: "Crawlability",
    categoryAr: "قابلية الزحف",
    titleEn: "Complete HTML delivered on initial SSR response",
    titleAr: "وصول محتوى HTML مكتمل في أول استجابة من الخادم",
    whyEn: "Ensures Googlebot, Bingbot, and AI crawlers index copy immediately without waiting for JavaScript.",
    whyAr: "يضمن أرشفة فورية في محركات البحث والذكاء الاصطناعي دون انتظار تشغيل جافاسكريبت."
  },
  {
    id: "unique-meta",
    categoryEn: "Metadata",
    categoryAr: "البيانات الوصفية",
    titleEn: "Unique <title> and meta description per route and locale",
    titleAr: "عنوان <title> ووصف تعريفي فريد لكل مسار ولكل لغة",
    whyEn: "Prevents duplicate snippet collisions across English and Arabic editions.",
    whyAr: "يمنع تكرار العناوين والنتائج المتطابقة بين النسخة العربية والإنجليزية."
  },
  {
    id: "canonical-hreflang",
    categoryEn: "Localization",
    categoryAr: "تعدد اللغات",
    titleEn: "Single canonical URL + bidirectional hreflang alternates",
    titleAr: "رابط canonical واحد + إشارات hreflang متبادلة",
    whyEn: "Tells search engines exactly which language version belongs to each query.",
    whyAr: "يوجّه محركات البحث لعرض الصفحة العربية للباحث بالعربية والإنجليزية للباحث بالإنجليزية."
  },
  {
    id: "explicit-dimensions",
    categoryEn: "Core Web Vitals",
    categoryAr: "مؤشرات الأداء",
    titleEn: "Explicit width/height attributes + non-empty ALT text on images",
    titleAr: "تحديد width وheight الصريحين + نص ALT وصفي لكل صورة",
    whyEn: "Eliminates image layout shift (CLS <= 0.1) while keeping media accessible.",
    whyAr: "يمنع قفز العناصر البصرية CLS ويحسّن إتاحة الوصول وإمكانية البحث."
  },
  {
    id: "font-preload",
    categoryEn: "Typography",
    categoryAr: "الخطوط",
    titleEn: "Preconnect/preload key Latin & Arabic font weights with display swap",
    titleAr: "التحميل المسبق لأوزان الخط العربي واللاتيني دون حجب العرض",
    whyEn: "Prevents invisible text flash during initial render.",
    whyAr: "يمنع اختفاء النص أو تومضه عند فتح الصفحة."
  },
  {
    id: "rtl-parity",
    categoryEn: "RTL UX",
    categoryAr: "تجربة العربية",
    titleEn: "Server-matched <html lang=\"ar\" dir=\"rtl\"> on Arabic routes",
    titleAr: "ضبط lang=\"ar\" وdir=\"rtl\" من الخادم في المسارات العربية",
    whyEn: "Delivers clean RTL reading alignment from byte zero without client flash.",
    whyAr: "يقدّم محاذاة عربية صحيحة منذ البايت الأول دون قفز من اليسار لليمين."
  },
  {
    id: "schema-jsonld",
    categoryEn: "GEO & Schema",
    categoryAr: "البيانات المنظمة",
    titleEn: "Valid Schema.org JSON-LD graph linked by @id",
    titleAr: "بيانات Schema.org JSON-LD صالحة ومتصلة بالمعرفات",
    whyEn: "Helps AI overviews and knowledge graphs verify brand entities and services.",
    whyAr: "يساعد محركات الإجابة بالذكاء الاصطناعي في التحقق من هوية الجهة والخدمات."
  },
  {
    id: "sitemap-robots",
    categoryEn: "Indexing",
    categoryAr: "الأرشفة",
    titleEn: "robots.txt referencing accurate sitemap.xml without blocking CSS/JS",
    titleAr: "ملف robots.txt يربط sitemap.xml بدقة دون حجب CSS أو JS",
    whyEn: "Allows legitimate search and AI retrieval bots to crawl public pages cleanly.",
    whyAr: "يسمح لبوتات البحث بالوصول الكامل للموارد اللازمة لرسم الصفحات وأرشفتها."
  }
]

export function formatChecklistMarkdown(checkedIds: string[], isAr: boolean): string {
  const pct = Math.round((checkedIds.length / CHECKLIST_ITEMS.length) * 100)
  const lines = [
    `# SEO & RTL Launch Readiness: ${pct}% (${checkedIds.length}/${CHECKLIST_ITEMS.length})`,
    ""
  ]
  for (const entry of CHECKLIST_ITEMS) {
    const mark = checkedIds.includes(entry.id) ? "x" : " "
    const title = isAr ? entry.titleAr : entry.titleEn
    lines.push(`- [${mark}] ${title}`)
  }
  return lines.join("\n")
}
