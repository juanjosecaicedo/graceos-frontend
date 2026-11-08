const BLOCKED_TAGS = [
  "script",
  "iframe",
  "object",
  "embed",
  "style",
  "link",
  "meta",
  "base",
  "form",
]

const DANGEROUS_URI = /^\s*(javascript|vbscript|data\s*:\s*text\/html)/i

export function sanitizeHtml(dirty: string | null | undefined): string {
  if (!dirty) return ""

  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return dirty
      .replace(/<(script|iframe|object|embed|style|link|meta|base|form)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/<(script|iframe|object|embed|style|link|meta|base|form)\b[^>]*\/?>/gi, "")
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/(href|src|xlink:href)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi, "")
  }

  const doc = new DOMParser().parseFromString(dirty, "text/html")

  BLOCKED_TAGS.forEach((tag) => {
    doc.body.querySelectorAll(tag).forEach((el) => el.remove())
  })

  doc.body.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase()
      if (name.startsWith("on") || name === "srcdoc") {
        el.removeAttribute(attr.name)
      } else if (
        (name === "href" || name === "src" || name === "xlink:href") &&
        DANGEROUS_URI.test(attr.value)
      ) {
        el.removeAttribute(attr.name)
      }
    })
  })

  return doc.body.innerHTML
}

