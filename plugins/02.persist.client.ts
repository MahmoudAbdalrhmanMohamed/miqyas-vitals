export default defineResuxPlugin(() => {
  if (typeof window === "undefined") return

  const hydratedNodes = new WeakSet<Element>()

  const restoreSavedScopes = () => {
    const nodes = document.querySelectorAll("[data-rx-hydrate]")
    nodes.forEach((node) => {
      if (hydratedNodes.has(node) || node.getAttribute("data-rx-restored") === "1") return
      const key = node.getAttribute("data-rx-hydrate")
      if (!key) return
      try {
        if (localStorage.getItem(key) !== null) {
          hydratedNodes.add(node)
          node.setAttribute("data-rx-restored", "1")
          node.dispatchEvent(new MouseEvent("click", { bubbles: true }))
        }
      } catch {}
    })
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(restoreSavedScopes, 0), { once: true })
  } else {
    setTimeout(restoreSavedScopes, 0)
  }
  document.addEventListener("resux:page:finish", () => setTimeout(restoreSavedScopes, 0))
})
