import { defineEventHandler, readBody, setResponseStatus } from "h3"

export interface AuditCheckItem {
  id: string
  status: "pass" | "warn" | "fail"
  labelEn: string
  labelAr: string
  detailEn: string
  detailAr: string
}

function isPrivateOrBlockedHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "")
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    return true
  }
  if (host === "::1" || host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd")) {
    return true
  }
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (ipv4) {
    const a = Number(ipv4[1])
    const b = Number(ipv4[2])
    if (a === 10 || a === 127 || a === 0) return true
    if (a === 169 && b === 254) return true
    if (a === 192 && b === 168) return true
    if (a === 172 && b >= 16 && b <= 31) return true
  }
  return false
}

function normalizeUrlInput(raw: string): URL | null {
  let candidate = raw.trim()
  if (!candidate) return null
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`
  }
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null
    if (parsed.username || parsed.password) return null
    if (isPrivateOrBlockedHost(parsed.hostname)) return null
    return parsed
  } catch {
    return null
  }
}

function stripTags(input: string): string {
  return input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}

function readAttr(tag: string, attrName: string): string {
  const m = tag.match(new RegExp(`\\b${attrName}\\s*=\\s*["']([^"']*)["']`, "i"))
  return m ? m[1].trim() : ""
}

export default defineEventHandler(async (event) => {
  const body = (await readBody(event).catch(() => null)) as { url?: string } | null
  const parsed = normalizeUrlInput(String(body?.url || ""))
  if (!parsed) {
    setResponseStatus(event, 400)
    return { ok: false, code: "invalid_url" }
  }

  const startedAt = performance.now()
  let response: Response
  try {
    response = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(8500),
      headers: {
        "user-agent": "Miqyas-SEO-Audit/1.0 (+https://miqyas-vitals.vercel.app)"
      }
    })
  } catch {
    setResponseStatus(event, 502)
    return { ok: false, code: "fetch_failed" }
  }

  const finalParsed = normalizeUrlInput(response.url || parsed.toString())
  if (!finalParsed) {
    setResponseStatus(event, 400)
    return { ok: false, code: "blocked_redirect" }
  }

  const rawHtml = (await response.text()).slice(0, 1_500_000)
  const ttfbMs = Math.max(1, Math.round(performance.now() - startedAt))
  const htmlKb = Math.round((Buffer.byteLength(rawHtml, "utf8") / 1024) * 10) / 10

  const htmlTag = rawHtml.match(/<html\b[^>]*>/i)?.[0] || ""
  const htmlLang = readAttr(htmlTag, "lang")
  const htmlDir = readAttr(htmlTag, "dir")

  const titleMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const titleText = titleMatch ? stripTags(titleMatch[1]) : ""

  const metaTags = rawHtml.match(/<meta\b[^>]*>/gi) || []
  let description = ""
  let ogTitle = ""
  let robotsMeta = ""
  for (const tag of metaTags) {
    const name = readAttr(tag, "name").toLowerCase()
    const prop = readAttr(tag, "property").toLowerCase()
    const content = readAttr(tag, "content")
    if (name === "description" && !description) description = content
    if (name === "robots" && !robotsMeta) robotsMeta = content
    if (prop === "og:title" && !ogTitle) ogTitle = content
  }

  const linkTags = rawHtml.match(/<link\b[^>]*>/gi) || []
  let canonical = ""
  let hreflangCount = 0
  for (const tag of linkTags) {
    const rel = readAttr(tag, "rel").toLowerCase()
    const href = readAttr(tag, "href")
    if (rel.split(/\s+/).includes("canonical") && !canonical) canonical = href
    if (rel.split(/\s+/).includes("alternate") && readAttr(tag, "hreflang")) hreflangCount++
  }

  const h1Matches = [...rawHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
  const h1Count = h1Matches.length
  const h1Sample = h1Matches[0] ? stripTags(h1Matches[0][1]).slice(0, 120) : ""

  const imgTags = rawHtml.match(/<img\b[^>]*>/gi) || []
  const missingAlt = imgTags.filter((tag) => !readAttr(tag, "alt")).length
  const missingDims = imgTags.filter((tag) => !readAttr(tag, "width") || !readAttr(tag, "height")).length

  const scriptTags = rawHtml.match(/<script\b[^>]*>/gi) || []
  const externalScripts = scriptTags.filter((t) => Boolean(readAttr(t, "src")) && !readAttr(t, "type").includes("ld+json")).length

  const jsonLdBlocks = [...rawHtml.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
  const schemaTypes: string[] = []
  let validJsonLdCount = 0
  for (const m of jsonLdBlocks) {
    try {
      const parsedJson = JSON.parse(m[1]) as unknown
      const items = Array.isArray(parsedJson) ? parsedJson : [parsedJson]
      for (const item of items) {
        if (item && typeof item === "object" && "@type" in item) {
          const t = (item as { "@type"?: unknown })["@type"]
          if (typeof t === "string") schemaTypes.push(t)
        }
      }
      validJsonLdCount++
    } catch {
      // Skip malformed JSON-LD block
    }
  }

  const checks: AuditCheckItem[] = []
  let score = 0

  if (response.status >= 200 && response.status < 300) {
    score += 15
    checks.push({
      id: "http-status",
      status: "pass",
      labelEn: `HTTP ${response.status} Reachable (${ttfbMs} ms)`,
      labelAr: `استجابة HTTP ${response.status} متاحة (${ttfbMs} مللي ثانية)`,
      detailEn: `HTML payload: ${htmlKb} KB.`,
      detailAr: `حجم استجابة HTML: ${htmlKb} كيلوبايت.`
    })
  } else {
    checks.push({
      id: "http-status",
      status: "fail",
      labelEn: `Non-200 Status (${response.status})`,
      labelAr: `حالة استجابة غير صالحة (${response.status})`,
      detailEn: "Public pages should return HTTP 200.",
      detailAr: "يجب أن تعيد الصفحات العامة حالة 200."
    })
  }

  if (titleText.length >= 15 && titleText.length <= 75) {
    score += 15
    checks.push({
      id: "title",
      status: "pass",
      labelEn: `Title Tag (${titleText.length} chars)`,
      labelAr: `عنوان الصفحة (${titleText.length} حرفاً)`,
      detailEn: titleText,
      detailAr: titleText
    })
  } else if (titleText.length > 0) {
    score += 8
    checks.push({
      id: "title",
      status: "warn",
      labelEn: `Title Length (${titleText.length} chars)`,
      labelAr: `طول العنوان (${titleText.length} حرفاً)`,
      detailEn: `${titleText} (target 15–75 chars).`,
      detailAr: `${titleText} (الموصى به 15–75 حرفاً).`
    })
  } else {
    checks.push({
      id: "title",
      status: "fail",
      labelEn: "Missing <title> Tag",
      labelAr: "وسم <title> مفقود",
      detailEn: "Every indexable route requires a unique <title>.",
      detailAr: "كل صفحة قابلة للأرشفة تتطلب عنوان <title> فريداً."
    })
  }

  if (description.length >= 60 && description.length <= 170) {
    score += 15
    checks.push({
      id: "meta-desc",
      status: "pass",
      labelEn: `Meta Description (${description.length} chars)`,
      labelAr: `الوصف التعريفي (${description.length} حرفاً)`,
      detailEn: description,
      detailAr: description
    })
  } else if (description.length > 0) {
    score += 8
    checks.push({
      id: "meta-desc",
      status: "warn",
      labelEn: `Meta Description (${description.length} chars)`,
      labelAr: `طول الوصف التعريفي (${description.length} حرفاً)`,
      detailEn: `${description} (ideal 60–170 chars).`,
      detailAr: `${description} (الطول المثالي 60–170 حرفاً).`
    })
  } else {
    checks.push({
      id: "meta-desc",
      status: "fail",
      labelEn: "Missing Meta Description",
      labelAr: "الوصف التعريفي مفقود",
      detailEn: "Add a clear <meta name=\"description\"> in SSR HTML.",
      detailAr: "أضف وسم meta description في HTML المرسل من الخادم."
    })
  }

  if (h1Count === 1) {
    score += 15
    checks.push({
      id: "h1",
      status: "pass",
      labelEn: "Single Primary <h1> Detected",
      labelAr: "عنوان رئيسي <h1> واحد سليم",
      detailEn: h1Sample || "Present in initial HTML.",
      detailAr: h1Sample || "موجود في أول استجابة HTML."
    })
  } else {
    checks.push({
      id: "h1",
      status: h1Count > 1 ? "warn" : "fail",
      labelEn: `Found ${h1Count} <h1> Elements`,
      labelAr: `تم العثور على ${h1Count} عنوان <h1>`,
      detailEn: "Use one primary <h1> per document for clean semantic hierarchy.",
      detailAr: "يُفضل استخدام عنوان <h1> رئيسي واحد في كل صفحة."
    })
  }

  if (canonical) {
    score += 10
    checks.push({
      id: "canonical",
      status: "pass",
      labelEn: "Canonical Link Present",
      labelAr: "رابط Canonical مضبوط",
      detailEn: `${canonical}${hreflangCount > 0 ? ` (${hreflangCount} hreflang alternates)` : ""}`,
      detailAr: `${canonical}${hreflangCount > 0 ? ` (${hreflangCount} بدائل hreflang)` : ""}`
    })
  } else {
    checks.push({
      id: "canonical",
      status: "warn",
      labelEn: "No Canonical <link> Found",
      labelAr: "رابط Canonical غير موجود",
      detailEn: "Explicit canonical tags prevent duplicate URL indexing.",
      detailAr: "تمنع روابط canonical أرشفة النسخ المكررة من الصفحة."
    })
  }

  if (htmlLang) {
    score += 10
    checks.push({
      id: "lang-dir",
      status: htmlLang.startsWith("ar") && htmlDir !== "rtl" ? "warn" : "pass",
      labelEn: `<html lang="${htmlLang}"${htmlDir ? ` dir="${htmlDir}"` : ""}>`,
      labelAr: `سمة اللغة والاتجاه: lang="${htmlLang}"${htmlDir ? ` dir="${htmlDir}"` : ""}`,
      detailEn: "Locale attributes detected directly in SSR HTML.",
      detailAr: "تم رصد سمات اللغة والاتجاه في كود HTML الأولي."
    })
  } else {
    checks.push({
      id: "lang-dir",
      status: "fail",
      labelEn: "Missing <html lang> Attribute",
      labelAr: "سمة <html lang> مفقودة",
      detailEn: "Declare lang and dir directly on the root <html> element.",
      detailAr: "يجب تعريف lang وdir على وسم <html> الجذري."
    })
  }

  if (validJsonLdCount > 0) {
    score += 10
    checks.push({
      id: "jsonld",
      status: "pass",
      labelEn: `Valid Schema.org JSON-LD (${schemaTypes.join(", ") || validJsonLdCount})`,
      labelAr: `بيانات Schema.org صالحة (${schemaTypes.join("، ") || validJsonLdCount})`,
      detailEn: `${validJsonLdCount} structured data block(s) parsed.`,
      detailAr: `تم التحقق من ${validJsonLdCount} كتلة بيانات منظمة.`
    })
  } else {
    checks.push({
      id: "jsonld",
      status: "warn",
      labelEn: "No JSON-LD Structured Data",
      labelAr: "لا توجد بيانات JSON-LD منظمة",
      detailEn: "Schema.org JSON-LD improves AI & search entity comprehension.",
      detailAr: "تساعد بيانات JSON-LD محركات البحث والذكاء الاصطناعي على فهم الكيانات."
    })
  }

  if (imgTags.length === 0 || (missingAlt === 0 && missingDims === 0)) {
    score += 10
    checks.push({
      id: "images",
      status: "pass",
      labelEn: `Images Accessible (${imgTags.length} checked)`,
      labelAr: `الصور متوافقة (${imgTags.length} صورة مفحوصة)`,
      detailEn: ogTitle ? `OpenGraph og:title verified; all images have ALT & dimensions.` : "All scanned images specify ALT and explicit dimensions.",
      detailAr: "جميع الصور المفحوصة تتضمن نص ALT وأبعاداً صريحة."
    })
  } else {
    score += 4
    checks.push({
      id: "images",
      status: "warn",
      labelEn: `${imgTags.length} Image(s): ${missingAlt} missing alt, ${missingDims} missing width/height`,
      labelAr: `${imgTags.length} صور: ${missingAlt} بدون نص بديل، ${missingDims} بدون أبعاد صريحة`,
      detailEn: "Add descriptive alt attributes and explicit width/height to prevent CLS.",
      detailAr: "أضف نصوص ALT والأبعاد الصريحة لمنع اهتزاز التخطيط CLS."
    })
  }

  return {
    ok: true,
    targetUrl: finalParsed.toString(),
    status: response.status,
    ttfbMs,
    htmlKb,
    externalScripts,
    robotsMeta: robotsMeta || "default",
    score: Math.min(100, score),
    checks
  }
})
