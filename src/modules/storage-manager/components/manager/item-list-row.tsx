"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { isGlobalView } from "../../types/view";
import type { StorageItem } from "../../types/items";
import { formatDate, formatFileSize } from "../../utils/formatters";
import { useItemMeta } from "./use-item-meta";
import { ItemThumb } from "./item-thumb";
import { ItemActionsMenu } from "./item-actions-menu";

/** Columns follow the listing's own width (container queries), so the details column never squeezes the names. */
export const LIST_COLUMNS =
  "grid-cols-[40px_minmax(0,1fr)_44px] @xl:grid-cols-[40px_minmax(0,1fr)_110px_88px_44px] @4xl:grid-cols-[40px_minmax(0,1fr)_200px_120px_96px_44px]";

export function ItemListRow({ item }: { item: StorageItem }) {
  const { locale } = useTranslation();
  const { view, selection, activate, preview } = useStorageRow(item);
  const meta = useItemMeta(item, isGlobalView(view));
  const active = selection.isSelected(item.key) || selection.focused?.key === item.key;

  return (
    <div
      className={cn(
        "grid items-center gap-2 border-b border-border/60 px-3 py-2 min-h-14 transition-colors hover:bg-muted/40",
        LIST_COLUMNS,
        active && "bg-primary/5 hover:bg-primary/10"
      )}
    >
      <Checkbox
        checked={selection.isSelected(item.key)}
        onCheckedChange={() => selection.toggle(item.key)}
        aria-label={item.name}
        className="justify-self-center"
      />
      <button type="button" onClick={activate} onDoubleClick={preview} className="flex min-w-0 items-center gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
        <ItemThumb item={item} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{item.name}</span>
          <span className="truncate text-xs text-muted-foreground">{meta}</span>
        </span>
      </button>
      <span className="hidden truncate text-sm text-muted-foreground @4xl:block">
        {item.type === "file" ? item.owner_church_name ?? "—" : "—"}
      </span>
      <span className="hidden text-sm text-muted-foreground @xl:block">{formatDate(item.updated_at, locale)}</span>
      <span className="hidden text-right text-sm tabular-nums text-muted-foreground @xl:block">{formatFileSize(item.size)}</span>
      <ItemActionsMenu item={item} />
    </div>
  );
}

/** Click: folders open, files show their details. Double click on a file: viewer. */
export function useStorageRow(item: StorageItem) {
  const storage = useStorage();
  const activate = () =>
    item.type === "folder" ? storage.nav.openFolder(item.id) : storage.selection.focus(item.key);
  const preview = () => item.type === "file" && storage.dialogs.openPreview(item.key);
  return { ...storage, activate, preview };
}
