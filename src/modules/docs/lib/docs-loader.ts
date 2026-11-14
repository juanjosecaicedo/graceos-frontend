import fs from "node:fs/promises";
import path from "node:path";
import { DOCS_MODULES } from "../config/docs-navigation";
import type {
  DocCategoryKey, DocDocument, DocFrontmatter, DocHeading, DocNavItem, DocSearchItem, DocStatus,
} from "../types";
import { slugifyHeading } from "./slugify";

const DOCS_ROOT = path.join(process.cwd(), "src/content/docs");
const VALID_STATUS: readonly DocStatus[] = ["estable", "beta", "proximamente"];
const VALID_CATEGORIES: readonly DocCategoryKey[] = [
  "core", "administration", "people", "ministry", "finances", "communications", "platform",
];
const unquote = (val: string): string => val.trim().replace(/^["']|["']$/g, "");

function parseFrontmatter(raw: string): { frontmatter: DocFrontmatter; content: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const data: Record<string, string | string[]> = {};
  let listKey: string | null = null;
  for (const line of (match?.[1] ?? "").split(/\r?\n/)) {
    const item = line.match(/^\s*-\s+(.+)$/);
    if (item && listKey) {
      data[listKey] = [...(Array.isArray(data[listKey]) ? data[listKey] : []), unquote(item[1])];
      continue;
    }
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (!kv) continue;
    const trimmed = kv[2].trim();
    listKey = !trimmed ? kv[1] : null;
    data[kv[1]] = !trimmed
      ? []
      : trimmed.startsWith("[") && trimmed.endsWith("]")
        ? trimmed.slice(1, -1).split(",").map(unquote).filter(Boolean)
        : unquote(trimmed);
  }
  const str = (k: string): string => (typeof data[k] === "string" ? data[k] : "");
  const status = VALID_STATUS.includes(str("status") as DocStatus) ? (str("status") as DocStatus) : "estable";
  const category = VALID_CATEGORIES.includes(str("category") as DocCategoryKey)
    ? (str("category") as DocCategoryKey) : "core";
  const roles = Array.isArray(data.roles) ? data.roles : undefined;
  return {
    frontmatter: { title: str("title"), description: str("description"), status, category, order: Number(str("order")) || 0, roles },
    content: match ? match[2] : raw,
  };
}

function extractHeadings(content: string): DocHeading[] {
  const headings: DocHeading[] = [];
  let inCode = false;
  for (const line of content.split(/\r?\n/)) {
    if (line.trim().startsWith("```")) { inCode = !inCode; continue; }
    const match = !inCode ? line.match(/^(#{2,3})\s+(.+)$/) : null;
    if (!match) continue;
    const text = match[2].trim();
    headings.push({ id: slugifyHeading(text), text, level: match[1].length as 2 | 3 });
  }
  return headings;
}

async function readMdxFile(slug: string, locale: string): Promise<string | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  for (const loc of locale === "es" ? ["es"] : [locale, "es"]) {
    try {
      return await fs.readFile(path.join(DOCS_ROOT, loc, `${slug}.mdx`), "utf8");
    } catch { /* fallback to default locale */ }
  }
  return null;
}

export async function getDocBySlug(slug: string, locale = "es"): Promise<DocDocument | null> {
  "use cache";
  const raw = await readMdxFile(slug, locale);
  if (!raw) return null;
  const { frontmatter, content } = parseFrontmatter(raw);
  return { slug, frontmatter, content, headings: extractHeadings(content) };
}

export async function getAllDocNavItems(locale = "es"): Promise<DocNavItem[]> {
  "use cache";
  return Promise.all(DOCS_MODULES.map(async (mod) => {
    const doc = await getDocBySlug(mod.slug, locale);
    return doc
      ? { slug: mod.slug, title: doc.frontmatter.title || mod.title, description: doc.frontmatter.description || mod.description, category: doc.frontmatter.category, status: doc.frontmatter.status, available: true }
      : { ...mod, available: false };
  }));
}

export async function getDocSearchItems(locale = "es"): Promise<DocSearchItem[]> {
  "use cache";
  const docs = await Promise.all(DOCS_MODULES.map((m) => getDocBySlug(m.slug, locale)));
  return docs.filter((d): d is DocDocument => d !== null).map((d) => ({
    slug: d.slug, title: d.frontmatter.title, description: d.frontmatter.description,
    category: d.frontmatter.category, headings: d.headings.map((h) => h.text),
  }));
}
