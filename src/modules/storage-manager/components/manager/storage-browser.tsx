"use client";

import { Upload } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { isGlobalView } from "../../types/view";
import { StorageToolbar } from "./storage-toolbar";
import { SelectionBar } from "./selection-bar";
import { ItemList } from "./item-list";
import { ItemGrid } from "./item-grid";
import { LoadMore } from "./load-more";
import { StorageEmpty } from "./storage-empty";
import { StorageSkeleton } from "./storage-skeleton";
import { DropOverlay } from "./drop-overlay";

/** The center card: toolbar, bulk bar, list or grid, and the drop target. */
export function StorageBrowser() {
  const { t } = useTranslation();
  const { view, data, path, canUpload } = useStorage();
  const global = isGlobalView(view);

  let body = view.layout === "grid" ? <ItemGrid /> : <ItemList />;
  if (data.isLoading) body = <StorageSkeleton />;
  else if (data.isError) body = <p className="p-6 text-sm text-destructive">{t("storage_manager.load_error")}</p>;
  else if (data.items.length === 0) body = <StorageEmpty />;

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card" aria-busy={data.isLoading}>
      <StorageToolbar />
      <SelectionBar />
      <DropOverlay>
        <div className="@container overflow-x-auto">{body}</div>
        <LoadMore />
        {canUpload && (
          <p className="mt-auto flex items-center gap-2 border-t px-3 py-3 text-xs text-muted-foreground">
            <Upload className="size-3.5" aria-hidden />
            {global
              ? t("storage_manager.drop_hint_global")
              : t("storage_manager.drop_hint", { name: path.current?.name ?? t("storage_manager.all_files") })}
          </p>
        )}
      </DropOverlay>
    </section>
  );
}
