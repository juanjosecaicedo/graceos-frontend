export type DocStatus = "estable" | "beta" | "proximamente";

export type DocCategoryKey =
  | "core"
  | "administration"
  | "people"
  | "ministry"
  | "finances"
  | "communications"
  | "platform";

export interface DocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface DocFrontmatter {
  title: string;
  description: string;
  status: DocStatus;
  category: DocCategoryKey;
  order: number;
  roles?: string[];
}

export interface DocNavItem {
  slug: string;
  title: string;
  description: string;
  category: DocCategoryKey;
  status: DocStatus;
  available: boolean;
}

export interface DocDocument {
  slug: string;
  frontmatter: DocFrontmatter;
  content: string;
  headings: DocHeading[];
}

export interface DocSearchItem {
  slug: string;
  title: string;
  description: string;
  category: DocCategoryKey;
  headings: string[];
}
