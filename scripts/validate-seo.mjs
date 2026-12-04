import { readFileSync, existsSync } from "node:fs"
import { resolve } from "node:path"

const BASE_CANONICAL = "https://miqyas-vitals.vercel.app"
const PUBLIC_ROUTES = ["/", "/checklist", "/about", "/ar", "/ar/checklist", "/ar/about"]

function assert(cond, msg) {
  if (!cond) throw new Error(`[ASSERTION_FAILED] ${msg}`)
}

async function resolveOrigin() {
  if (process.env.AUDIT_ORIGIN) return process.env.AUDIT_ORIGIN
  for (const port of [process.env.PORT, 3001, 3000].filter(Boolean)) {
    try {
      const r = await fetch(`http://localhost:${port}/`, { method: "HEAD" })
      if (r.status === 200) return `http://localhost:${port}`
    } catch {}
  }
  throw new Error("No active server found on AUDIT_ORIGIN or localhost:3001/3000")
}

async function main() {
  const origin = await resolveOrigin()
  console.log(`[SEO/GEO/AEO/OG AUDIT] Target: ${origin}`)
  let checks = 0
  const seenTitles = new Set()
  const seenDescs = new Set()

  for (const route of PUBLIC_ROUTES) {
    const res = await fetch(`${origin}${route}`)
    assert(res.status === 200, `${route} returned HTTP ${res.status}`)
    const html = await res.text()

    const isAr = route === "/ar" || route.startsWith("/ar/")
    const htmlTag = html.match(/<html[^>]*>/i)?.[0] || ""
    assert(
      isAr ? htmlTag.includes('lang="ar"') && htmlTag.includes('dir="rtl"') : htmlTag.includes('lang="en"') && htmlTag.includes('dir="ltr"'),
      `Bad <html lang/dir> on ${route}: ${htmlTag}`
    )

    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim() || ""
    assert(title.length > 10 && !seenTitles.has(title), `Missing or duplicate <title> on ${route}: ${title}`)
    seenTitles.add(title)

    const desc = html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/)?.[1]?.trim() || ""
    assert(desc.length > 30 && !seenDescs.has(desc), `Missing or duplicate description on ${route}`)
    seenDescs.add(desc)

    const robots = html.match(/<meta[^>]*name="robots"[^>]*content="([^"]+)"/)?.[1] || ""
    assert(robots.includes("index") && robots.includes("follow"), `Missing index/follow robots on ${route}`)

    const canonicals = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/gi)]
    assert(canonicals.length === 1, `Expected 1 canonical on ${route}, got ${canonicals.length}`)
    assert(html.includes('hreflang="en"') && html.includes('hreflang="ar"') && html.includes('hreflang="x-default"'), `Missing hreflang on ${route}`)

    const ogImg = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/)?.[1] || ""
    const ogW = html.match(/<meta[^>]*property="og:image:width"[^>]*content="([^"]+)"/)?.[1] || ""
    const ogH = html.match(/<meta[^>]*property="og:image:height"[^>]*content="([^"]+)"/)?.[1] || ""
    const twImg = html.match(/<meta[^>]*name="twitter:image"[^>]*content="([^"]+)"/)?.[1] || ""
    const twCard = html.match(/<meta[^>]*name="twitter:card"[^>]*content="([^"]+)"/)?.[1] || ""
    assert(ogImg && twImg && ogW === "1200" && ogH === "630" && twCard === "summary_large_image", `Incomplete OG/Twitter 1200x630 tags on ${route}`)
    assert(!ogImg.toLowerCase().endsWith(".svg"), `SVG OG image forbidden on ${route}`)

    const fetchImgUrl = ogImg.startsWith(BASE_CANONICAL) ? `${origin}${ogImg.slice(BASE_CANONICAL.length)}` : ogImg
    const imgRes = await fetch(fetchImgUrl)
    assert(imgRes.status === 200, `OG image returned ${imgRes.status}: ${fetchImgUrl}`)
    assert(/^image\/(jpeg|jpg|png|webp)/i.test(imgRes.headers.get("content-type") || ""), `Invalid OG image MIME type on ${route}`)

    const visibleHtml = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    const h1Count = [...visibleHtml.matchAll(/<h1\b[^>]*>/gi)].length
    assert(h1Count === 1, `Expected exactly 1 <h1> on ${route}, got ${h1Count}`)

    const schemaRaw = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i)?.[1]
    assert(schemaRaw, `Missing JSON-LD on ${route}`)
    const parsed = JSON.parse(schemaRaw)
    const graph = Array.isArray(parsed) ? parsed : [parsed]
    assert(graph.every((node) => node["@context"] === "https://schema.org"), `Invalid JSON-LD @context on ${route}`)
    if (route === "/" || route === "/ar") {
      assert(graph.some((node) => node["@type"] === "FAQPage"), `Missing AEO FAQPage schema on ${route}`)
    }

    assert(!html.includes("fonts.googleapis.com"), `Found blocking external Google Fonts stylesheet on ${route}`)
    const fontPreloads = [...html.matchAll(/<link[^>]*rel="preload"[^>]*href="([^"]+)"[^>]*as="font"[^>]*>/gi)].map((m) => m[1])
    assert(fontPreloads.length >= 1, `Missing above-the-fold font preload on ${route}`)
    if (isAr) {
      assert(fontPreloads.some((h) => h.includes("arabic-ar-400")), `Missing Arabic font preload on ${route}`)
    } else {
      assert(fontPreloads.some((h) => h.includes("space-grotesk")), `Missing Space Grotesk font preload on ${route}`)
    }

    checks += 9
    console.log(`  ✓ ${route}: SEO + JSON-LD + OG (${ogImg.split("/").pop()}) OK`)
  }

  const res404 = await fetch(`${origin}/non-existent-seo-probe-${Date.now()}`)
  assert(res404.status === 404, `Expected 404 status, got ${res404.status}`)
  const html404 = await res404.text()
  assert(html404.includes("noindex"), "Missing noindex on 404 page")
  checks += 2

  for (const rel of ["public/robots.txt", "public/sitemap.xml", "public/llms.txt", "public/llms-full.txt"]) {
    assert(existsSync(resolve(rel)), `Missing ${rel}`)
  }
  const robotsTxt = readFileSync(resolve("public/robots.txt"), "utf8")
  const sitemapXml = readFileSync(resolve("public/sitemap.xml"), "utf8")
  const llmsTxt = readFileSync(resolve("public/llms.txt"), "utf8")
  assert(robotsTxt.includes("OAI-SearchBot") && robotsTxt.includes("GPTBot") && robotsTxt.includes("PerplexityBot") && robotsTxt.includes("ClaudeBot"), "robots.txt missing AI crawlers")
  assert(sitemapXml.includes("<lastmod>"), "sitemap.xml missing <lastmod>")
  for (const r of PUBLIC_ROUTES) {
    assert(sitemapXml.includes(`${BASE_CANONICAL}${r === "/" ? "/" : r}`), `sitemap.xml missing ${r}`)
  }
  assert(llmsTxt.includes("# Miqyas Web Vitals"), "llms.txt missing brand heading")
  const lazyFontCssRes = await fetch(`${origin}/fonts-lazy.css`)
  assert(lazyFontCssRes.status === 200, `Missing lazy font CSS /fonts-lazy.css -> ${lazyFontCssRes.status}`)
  checks += 5

  console.log(`ALL ${checks} SEO/GEO/AEO/OG CHECKS PASSED FOR MIQYAS-VITALS`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
