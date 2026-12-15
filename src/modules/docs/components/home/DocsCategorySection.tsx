"use client";

import { useTranslation } from "@/context/i18n-context";
import { DOC_CATEGORY_ICONS } from "@/modules/docs/config/docs-categories";
import type { DocCategoryKey, DocNavItem } from "@/modules/docs/types";
import { DocsModuleTile } from "./DocsModuleTile";

export function DocsCategorySection({ category, items }: { category: DocCategoryKey; items: DocNavItem[] }) {
  const { t } = useTranslation();
  const Icon = DOC_CATEGORY_ICONS[category];
  const headingId = `docs-category-${category}`;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="flex items-center gap-2.5 text-lg font-semibold">
        <Icon className="size-5 text-primary" />
        {t(`docs.categories.${category}`)}
        <span className="text-sm font-normal text-muted-foreground">
          {t(items.length === 1 ? "docs.home.guides_one" : "docs.home.guides_other", { count: items.length })}
        </span>
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => <DocsModuleTile key={item.slug} item={item} />)}
      </div>
    </section>
  );
}
