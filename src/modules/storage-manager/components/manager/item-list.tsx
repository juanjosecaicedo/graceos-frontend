"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { ItemListRow, LIST_COLUMNS } from "./item-list-row";

export function ItemList() {
  const { t } = useTranslation();
  const { data, selection } = useStorage();

  return (
    <div aria-label={t("storage_manager.title")}>
      <div
        className={cn(
          "grid items-center gap-2 border-b px-3 py-2.5 text-xs font-medium text-muted-foreground",
          LIST_COLUMNS
        )}
      >
        <Checkbox
          checked={selection.allSelected}
          onCheckedChange={selection.toggleAll}
          aria-label={t("storage_manager.select_all")}
          className="justify-self-center"
        />
        <span>{t("storage_manager.name_col")}</span>
        <span className="hidden @4xl:block">{t("storage_manager.owner_col")}</span>
        <span className="hidden @xl:block">{t("storage_manager.date_col")}</span>
        <span className="hidden text-right @xl:block">{t("storage_manager.size_col")}</span>
        <span />
      </div>
      {data.items.map((item) => (
        <ItemListRow key={item.key} item={item} />
      ))}
    </div>
  );
}
