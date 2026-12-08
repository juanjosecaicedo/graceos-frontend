"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import type { StorageItem } from "../../types/items";
import { formatFileSize } from "../../utils/formatters";
import { ItemThumb } from "./item-thumb";
import { ItemActionsMenu } from "./item-actions-menu";
import { useStorageRow } from "./item-list-row";
import { useItemMeta } from "./use-item-meta";
import { isGlobalView } from "../../types/view";

function ItemCard({ item }: { item: StorageItem }) {
  const { view, selection, activate, preview } = useStorageRow(item);
  const meta = useItemMeta(item, isGlobalView(view));
  const active = selection.isSelected(item.key) || selection.focused?.key === item.key;

  return (
    <div className={cn("group relative overflow-hidden rounded-xl border bg-card transition-colors", active ? "border-primary ring-1 ring-primary/30" : "hover:border-foreground/20")}>
      <button type="button" onClick={activate} onDoubleClick={preview} className="flex w-full flex-col text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
        <ItemThumb item={item} size="lg" />
        <span className="flex min-w-0 flex-col gap-0.5 px-3 py-2.5">
          <span className="truncate text-sm font-medium">{item.name}</span>
          <span className="truncate text-xs text-muted-foreground">
            {meta} · {formatFileSize(item.size)}
          </span>
        </span>
      </button>
      <Checkbox
        checked={selection.isSelected(item.key)}
        onCheckedChange={() => selection.toggle(item.key)}
        aria-label={item.name}
        className="absolute left-2.5 top-2.5 bg-background"
      />
      <div className="absolute right-1.5 top-1.5 rounded-md bg-background/90">
        <ItemActionsMenu item={item} />
      </div>
    </div>
  );
}

export function ItemGrid() {
  const { t } = useTranslation();
  const { data } = useStorage();

  return (
    <div role="list" aria-label={t("storage_manager.title")} className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3 p-3">
      {data.items.map((item) => (
        <div role="listitem" key={item.key}>
          <ItemCard item={item} />
        </div>
      ))}
    </div>
  );
}
