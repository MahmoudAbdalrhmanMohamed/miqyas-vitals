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

export interface AuditCheckItem {
  id: string
  status: "pass" | "warn" | "fail"
  labelEn: string
  labelAr: string
  detailEn: string
  detailAr: string
}

export interface LiveAuditResult {
  ok: boolean
  code?: string
  targetUrl?: string
  status?: number
  ttfbMs?: number
  htmlKb?: number
  externalScripts?: number
  robotsMeta?: string
  score?: number
  checks?: AuditCheckItem[]
}

export const SITE_URL = "https://miqyas-vitals.vercel.app"
export const REPO_URL = "https://github.com/MahmoudAbdalrhmanMohamed/miqyas-vitals"
export const STUDIO_URL = "https://ruxio-site.vercel.app"

export const PRESET_AUDIT_URLS = [
  "https://ruxio-site.vercel.app",
  "https://khatwa-lms.vercel.app",
  "https://qalam-press.vercel.app"
]

export const NETWORK_PROFILES: NetworkProfile[] = [
  { id: "wifi", mbps: 25, rttMs: 20, labelEn: "Fiber / Wi-Fi (25 Mbps)", labelAr: "واي فاي سريع (25 ميجابت)" },
  { id: "4g", mbps: 8, rttMs: 65, labelEn: "Mobile 4G (8 Mbps)", labelAr: "جوال 4G (8 ميجابت)" },
  { id: "3g", mbps: 1.5, rttMs: 220, labelEn: "Slow 3G (1.5 Mbps)", labelAr: "شبكة 3G (1.5 ميجابت)" }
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

export function clampNumber(raw: unknown, min: number, max: number, fallback: number): number {
  const num = Number(raw)
  if (!Number.isFinite(num)) return fallback
  return Math.max(min, Math.min(max, Math.round(num)))
}

export function readEventNumber(ev: unknown, min: number, max: number, fallback: number): number {
  if (!ev || typeof ev !== "object") return fallback
  const target = (ev as { target?: { value?: unknown } }).target
  return clampNumber(target?.value, min, max, fallback)
}

export function readFormInputValue(formId: string, fieldName: string): string {
  const doc = globalThis.document
  if (!doc) return ""
  const formEl = doc.getElementById(formId)
  if (!formEl || !(formEl instanceof globalThis.HTMLFormElement)) return ""
  const data = new globalThis.FormData(formEl)
  return String(data.get(fieldName) || "").trim()
}

export function setFormInputValue(formId: string, fieldId: string, val: string): void {
  const doc = globalThis.document
  if (!doc) return
  const inputEl = doc.getElementById(fieldId)
  if (inputEl && inputEl instanceof globalThis.HTMLInputElement) {
    inputEl.value = val
    return
  }
  const formEl = doc.getElementById(formId)
  if (formEl && formEl instanceof globalThis.HTMLFormElement) {
    const named = formEl.elements.namedItem(fieldId)
    if (named && named instanceof globalThis.HTMLInputElement) {
      named.value = val
    }
  }
}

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

export function formatLiveAuditMarkdown(audit: LiveAuditResult, isAr: boolean): string {
  if (!audit.ok || !audit.targetUrl) return ""
  const lines = [
    isAr
      ? `# تقرير فحص السيو والأداء: ${audit.targetUrl}`
      : `# Live Technical SEO & Vitals Audit: ${audit.targetUrl}`,
    "",
    `- Score: ${audit.score ?? 0}/100`,
    `- Status: HTTP ${audit.status ?? 0}`,
    `- Response Time (TTFB): ${audit.ttfbMs ?? 0} ms`,
    `- HTML Size: ${audit.htmlKb ?? 0} KB`,
    `- External Scripts: ${audit.externalScripts ?? 0}`,
    ""
  ]
  for (const chk of audit.checks || []) {
    const badge = chk.status === "pass" ? "PASS" : chk.status === "warn" ? "WARN" : "FAIL"
    const label = isAr ? chk.labelAr : chk.labelEn
    const detail = isAr ? chk.detailAr : chk.detailEn
    lines.push(`- [${badge}] **${label}** — ${detail}`)
  }
  return lines.join("\n")
}

export function downloadMarkdownFile(filename: string, content: string): boolean {
  try {
    const doc = globalThis.document
    if (!doc?.body || typeof globalThis.Blob === "undefined") return false
    const blob = new globalThis.Blob([content], { type: "text/markdown;charset=utf-8" })
    const url = globalThis.URL.createObjectURL(blob)
    const link = doc.createElement("a")
    link.href = url
    link.download = filename
    doc.body.appendChild(link)
    link.click()
    doc.body.removeChild(link)
    setTimeout(() => globalThis.URL.revokeObjectURL(url), 1000)
    return true
  } catch {
    return false
  }
}

export function loadStoredIds(storageKey: string, fallback: string[]): string[] {
  try {
    const raw = globalThis.localStorage?.getItem(storageKey)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.every((x) => typeof x === "string")) {
      return parsed
    }
    return fallback
  } catch {
    return fallback
  }
}

export function saveStoredIds(storageKey: string, ids: string[]): void {
  try {
    globalThis.localStorage?.setItem(storageKey, JSON.stringify(ids))
  } catch {}
}

export function createInitialAuditResult(): LiveAuditResult | null {
  return null
}

export function isBlockedClientUrl(rawUrl: string): boolean {
  let candidate = rawUrl.trim()
  if (!candidate) return true
  if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return true
    if (parsed.username || parsed.password) return true
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "")
    if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return true
    if (host === "::1" || host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd")) return true
    const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
    if (ipv4) {
      const a = Number(ipv4[1])
      const b = Number(ipv4[2])
      if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31)) {
        return true
      }
    }
    return false
  } catch {
    return true
  }
}

export async function runLiveAuditRequest(targetUrl: string): Promise<LiveAuditResult> {
  if (isBlockedClientUrl(targetUrl)) {
    return { ok: false, code: "invalid_url" }
  }
  const res = await globalThis.fetch("/api/audit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: targetUrl })
  })
  const data = (await res.json().catch(() => null)) as LiveAuditResult | null
  if (!res.ok || !data || !data.ok) {
    return {
      ok: false,
      code: data?.code === "invalid_url" || data?.code === "blocked_redirect" ? "invalid_url" : "fetch_failed"
    }
  }
  return data
}
