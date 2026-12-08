"use client";

import { FolderInput, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { plural } from "../../utils/plural";

/** Bulk actions, shown under the toolbar while something is checked. */
export function SelectionBar() {
  const { t } = useTranslation();
  const { selection, dialogs, canAll } = useStorage();
  const items = selection.selected;
  if (items.length === 0) return null;

  return (
    <div
      className="flex flex-wrap items-center gap-2 border-b border-primary/20 bg-primary/5 px-3 py-2"
      role="region"
      aria-label={t("storage_manager.selection.label")}
    >
      <span className="mr-1 text-sm font-semibold text-primary" aria-live="polite">
        {plural(t, "storage_manager.selection.count", items.length)}
      </span>
      {canAll("edit", items) && (
        <Button size="sm" variant="outline" className="bg-background" onClick={() => dialogs.openMove(items)}>
          <FolderInput /> {t("storage_manager.actions.move")}
        </Button>
      )}
      {canAll("delete", items) && (
        <Button
          size="sm"
          variant="outline"
          className="bg-background text-destructive hover:text-destructive"
          onClick={() => dialogs.openDelete(items)}
        >
          <Trash2 /> {t("storage_manager.delete")}
        </Button>
      )}
      <Button size="sm" variant="ghost" className="ml-auto" onClick={selection.clear}>
        <X /> {t("storage_manager.cancel")}
      </Button>
    </div>
  );
}
