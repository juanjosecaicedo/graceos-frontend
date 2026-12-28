/**
 * Formato de WhatsApp: *negrita*, _cursiva_, ~tachado~, ```monoespaciado```,
 * `código`, listas con "* " o "- ", numeradas con "1. " y citas con "> ".
 */
export type SpanStyle = "plain" | "bold" | "italic" | "strike" | "mono" | "code";
export interface TextSpan { text: string; style: SpanStyle }
export interface TextLine { kind: "text" | "bullet" | "number" | "quote"; marker?: string; spans: TextSpan[] }

const INLINE = /```([^`]+)```|`([^`\n]+)`|\*([^*\n]+)\*|_([^_\n]+)_|~([^~\n]+)~/g;
const STYLES: SpanStyle[] = ["mono", "code", "bold", "italic", "strike"];

/** Un marcador cuenta solo si no está pegado a letras por fuera (como en WhatsApp: a*b*c no es negrita). */
function opensAndCloses(text: string, start: number, end: number): boolean {
  const before = text[start - 1];
  const after = text[end];
  const word = /[\p{L}\p{N}]/u;
  return !(before && word.test(before)) && !(after && word.test(after));
}

export function parseSpans(text: string): TextSpan[] {
  const spans: TextSpan[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    const group = match.slice(1).findIndex((g) => g !== undefined);
    const inner = match[group + 1]!;
    if (inner.trim() !== inner || !opensAndCloses(text, start, end)) continue;
    if (start > last) spans.push({ text: text.slice(last, start), style: "plain" });
    spans.push({ text: inner, style: STYLES[group]! });
    last = end;
  }
  if (last < text.length) spans.push({ text: text.slice(last), style: "plain" });
  return spans;
}

export function parseLines(text: string): TextLine[] {
  return text.split("\n").map((line) => {
    let m = line.match(/^[*-] (.*)$/);
    if (m) return { kind: "bullet", marker: "•", spans: parseSpans(m[1]!) };
    m = line.match(/^(\d{1,3})\. (.*)$/);
    if (m) return { kind: "number", marker: `${m[1]}.`, spans: parseSpans(m[2]!) };
    m = line.match(/^> ?(.*)$/);
    if (m) return { kind: "quote", spans: parseSpans(m[1]!) };
    return { kind: "text", spans: parseSpans(line) };
  });
}

/** El texto sin marcas, para vistas previas y avisos. */
export function plainText(text: string): string {
  return parseLines(text)
    .map((l) => (l.marker ? `${l.marker} ` : "") + l.spans.map((s) => s.text).join(""))
    .join("\n");
}
