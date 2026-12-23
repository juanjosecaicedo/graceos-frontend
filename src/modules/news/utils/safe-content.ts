const ALLOWED = new Set(["p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "ul", "ol", "li", "blockquote", "a"]);
const DROPPED_WITH_CONTENT = /<(script|style|iframe|object|svg|math|template|noscript)\b[\s\S]*?(?:<\/\1\s*>|$)/gi;

const escapeText = (text: string) => text.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function renderTag(closing: string, name: string, attributes: string): string {
  const tag = name.toLowerCase() === "h1" ? "h2" : name.toLowerCase();
  if (!ALLOWED.has(tag)) return " ";
  if (closing) return `</${tag}>`;
  if (tag !== "a") return `<${tag}>`;

  const href = /\bhref\s*=\s*["']?(https?:\/\/[^\s"'<>]+)/i.exec(attributes)?.[1];
  return href ? `<a href="${escapeText(href)}" target="_blank" rel="noopener noreferrer nofollow">` : "<a>";
}

/**
 * HTML of the editor for a page anyone can open. It is rebuilt from an allow
 * list: every tag comes out without its attributes (links keep an http(s)
 * address) and everything else is written as text, so no markup slips through.
 */
export function safeContent(html: string): string {
  const source = html.replace(DROPPED_WITH_CONTENT, "");
  const tag = /<(\/?)([a-z][a-z0-9]*)\b([^<>]*)>/gi;
  let output = "";
  let position = 0;

  for (const match of source.matchAll(tag)) {
    output += escapeText(source.slice(position, match.index));
    output += renderTag(match[1], match[2], match[3]);
    position = match.index + match[0].length;
  }

  return output + escapeText(source.slice(position));
}
