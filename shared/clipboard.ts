export async function copyTextReliable(text: string): Promise<boolean> {
  if (!text) return false

  try {
    const clip = globalThis.navigator?.clipboard
    if (clip && typeof clip.writeText === "function") {
      await clip.writeText(text)
      return true
    }
  } catch {
    // Fallback below handles restricted contexts or headless browsers
  }

  try {
    const doc = globalThis.document
    if (!doc?.body) return false
    const textarea = doc.createElement("textarea")
    textarea.value = text
    textarea.setAttribute("readonly", "")
    textarea.style.position = "fixed"
    textarea.style.opacity = "0"
    textarea.style.insetInlineStart = "-9999px"
    doc.body.appendChild(textarea)
    textarea.select()
    const ok = doc.execCommand("copy")
    doc.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}
