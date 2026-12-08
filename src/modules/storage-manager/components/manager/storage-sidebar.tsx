"use client";

import { useTranslation } from "@/context/i18n-context";
import { FolderTree } from "./folder-tree";
import { TypeFilters } from "./type-filters";

export function StorageSidebar() {
  const { t } = useTranslation();

  return (
    <aside className="order-last flex flex-col gap-4 rounded-xl border bg-card p-2.5 lg:order-none lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
      <section className="flex flex-col gap-1">
        <h2 className="px-2 pt-1 text-xs font-medium text-muted-foreground">{t("storage_manager.folders")}</h2>
        <FolderTree />
      </section>
      <section className="flex flex-col gap-1 border-t pt-3">
        <h2 className="px-2 text-xs font-medium text-muted-foreground">{t("storage_manager.by_type")}</h2>
        <TypeFilters />
      </section>
    </aside>
  );
}
