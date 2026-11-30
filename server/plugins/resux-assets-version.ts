import type { H3Event } from "h3"

const ASSET_RE = /(\/__resux\/(?:handlers|plugins|middleware|vue-islands)\/[^"'?\\]+\.mjs)(?!\?v=)/g
const BUILD_ID_RE = /"__resuxBuildId"\s*:\s*"([A-Za-z0-9_-]+)"/
const STATIC_EXT_RE = /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|css|m?js|map|txt|xml|json)$/i

function appendBuildVersion(body: string): string {
  const match = body.match(BUILD_ID_RE)
  if (!match) return body
  return body.replace(ASSET_RE, `$1?v=${match[1]}`)
}

function toBuffer(chunk: unknown, encoding?: unknown): Buffer | null {
  if (chunk == null || typeof chunk === "function") return null
  if (Buffer.isBuffer(chunk)) return chunk
  if (chunk instanceof Uint8Array) return Buffer.from(chunk)
  if (typeof chunk === "string") {
    const enc = typeof encoding === "string" ? (encoding as BufferEncoding) : "utf8"
    return Buffer.from(chunk, enc)
  }
  return null
}

function shouldRewriteText(pathname: string, preview: string): boolean {
  const trimmed = preview.trimStart()
  return (
    trimmed.startsWith("<!doctype html") ||
    trimmed.startsWith("<!DOCTYPE html") ||
    (pathname.startsWith("/__resux/route") && trimmed.startsWith("{"))
  )
}

export default (nitroApp: { hooks: { hook: (name: string, fn: (event: H3Event) => void) => void } }) => {
  nitroApp.hooks.hook("request", (event: H3Event) => {
    const reqUrl = event.node?.req?.url || "/"
    const pathname = reqUrl.split("?")[0] || "/"
    if (
      pathname.startsWith("/api/") ||
      (pathname.startsWith("/__resux/") && !pathname.startsWith("/__resux/route")) ||
      (STATIC_EXT_RE.test(pathname) && !pathname.startsWith("/__resux/route"))
    ) {
      return
    }

    const res = event.node?.res
    if (!res) return

    const rawWrite = res.write.bind(res) as (...args: unknown[]) => boolean
    const rawEnd = res.end.bind(res) as (...args: unknown[]) => unknown
    const chunks: Buffer[] = []
    let passthrough = false
    let decided = false

    res.write = ((chunk: unknown, encodingOrCb?: unknown, maybeCb?: unknown) => {
      const cb = typeof encodingOrCb === "function" ? encodingOrCb : typeof maybeCb === "function" ? maybeCb : undefined
      if (passthrough) {
        return rawWrite(chunk, encodingOrCb, maybeCb)
      }
      const buf = toBuffer(chunk, typeof encodingOrCb === "string" ? encodingOrCb : undefined)
      if (!buf) {
        return rawWrite(chunk, encodingOrCb, maybeCb)
      }
      if (!decided && buf.length > 0) {
        decided = true
        if (!shouldRewriteText(pathname, buf.toString("utf8", 0, Math.min(buf.length, 64)))) {
          passthrough = true
          return rawWrite(chunk, encodingOrCb, maybeCb)
        }
        if (!res.headersSent) {
          try {
            res.removeHeader("content-length")
          } catch {}
        }
      }
      chunks.push(buf)
      if (typeof cb === "function") {
        try {
          ;(cb as () => void)()
        } catch {}
      }
      return true
    }) as typeof res.write

    res.end = ((chunk?: unknown, encodingOrCb?: unknown, maybeCb?: unknown) => {
      const cb =
        typeof chunk === "function"
          ? chunk
          : typeof encodingOrCb === "function"
            ? encodingOrCb
            : typeof maybeCb === "function"
              ? maybeCb
              : undefined

      if (passthrough) {
        return rawEnd(chunk, encodingOrCb, maybeCb)
      }

      const tail = toBuffer(chunk, typeof encodingOrCb === "string" ? encodingOrCb : undefined)
      if (tail && tail.length > 0) {
        chunks.push(tail)
      }

      if (chunks.length === 0) {
        return rawEnd(chunk, encodingOrCb, maybeCb)
      }

      const rawBuf = Buffer.concat(chunks)
      if (!decided && !shouldRewriteText(pathname, rawBuf.toString("utf8", 0, Math.min(rawBuf.length, 64)))) {
        return rawEnd(rawBuf, cb)
      }

      if (!res.headersSent) {
        try {
          res.removeHeader("content-length")
        } catch {}
      }
      return rawEnd(appendBuildVersion(rawBuf.toString("utf8")), "utf8", cb)
    }) as typeof res.end
  })
}
