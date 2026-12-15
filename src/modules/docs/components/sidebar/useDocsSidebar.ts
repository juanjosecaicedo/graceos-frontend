"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { DOC_CATEGORIES } from "@/modules/docs/config/docs-navigation";
import type { DocCategoryKey, DocNavItem } from "@/modules/docs/types";

const normalize = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Filter text, open groups (the current guide's group starts open) and the groups to show. */
export function useDocsSidebar(items: DocNavItem[], docsBase: string) {
  const pathname = usePathname();
  const activeSlug = pathname.startsWith(`${docsBase}/`) ? pathname.slice(docsBase.length + 1).split("/")[0] : undefined;
  const activeCategory = items.find((item) => item.slug === activeSlug)?.category;
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<DocCategoryKey[] | null>(null);
  const open = opened ?? [activeCategory ?? "core"];
  const q = normalize(query.trim());

  const groups = useMemo(() => DOC_CATEGORIES.map((category) => {
    const all = items.filter((item) => item.category === category);
    const shown = q ? all.filter((item) => normalize(item.title).includes(q)) : all;
    return { category, all, shown };
  }).filter((group) => group.shown.length > 0), [items, q]);

  const isOpen = (category: DocCategoryKey) => (q ? true : open.includes(category));
  const setOpen = (category: DocCategoryKey, value: boolean) =>
    setOpened(value ? [...open.filter((c) => c !== category), category] : open.filter((c) => c !== category));

  return { query, setQuery, groups, isOpen, setOpen, activeSlug, isHome: pathname === docsBase };
}
