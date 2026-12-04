export default defineResuxPlugin(() => {
  if (typeof window === "undefined") return

  const injectLazyFonts = () => {
    if (document.getElementById("rx-lazy-fonts")) return
    const link = document.createElement("link")
    link.id = "rx-lazy-fonts"
    link.rel = "stylesheet"
    link.href = "/fonts-lazy.css"
    document.head.appendChild(link)
  }

  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(injectLazyFonts, { timeout: 1200 })
    } else {
      window.requestAnimationFrame(() => window.setTimeout(injectLazyFonts, 0))
    }
  }

  if (document.readyState === "complete") {
    schedule()
  } else {
    window.addEventListener("load", schedule, { once: true })
  }
})
