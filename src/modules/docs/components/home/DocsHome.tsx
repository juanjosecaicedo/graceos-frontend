"use client";

import { DOC_CATEGORIES } from "@/modules/docs/config/docs-navigation";
import type { DocNavItem } from "@/modules/docs/types";
import { DocsHomeHero } from "./DocsHomeHero";
import { DocsStartHere } from "./DocsStartHere";
import { DocsCategorySection } from "./DocsCategorySection";

export function DocsHome({ items }: { items: DocNavItem[] }) {
  return (
    <div className="flex max-w-5xl flex-col gap-10">
      <DocsHomeHero />
      <DocsStartHere items={items} />
      {DOC_CATEGORIES.map((category) => {
        const groupItems = items.filter((item) => item.category === category);
        return groupItems.length > 0 && <DocsCategorySection key={category} category={category} items={groupItems} />;
      })}
    </div>
  );
}
