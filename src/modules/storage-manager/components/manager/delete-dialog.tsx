"use client";

import { AlertConfirm } from "@/components/alert-confirm";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { plural } from "../../utils/plural";

/** Says what goes away: folders are deleted with everything inside them. */
export function DeleteDialog() {
  const { t } = useTranslation();
  const { dialogs, mutations, selection } = useStorage();
  const items = dialogs.of("delete")?.items ?? [];
  const folders = items.filter((i) => i.type === "folder");
  const inside = folders.reduce((sum, f) => sum + (f.type === "folder" ? f.items_count ?? 0 : 0), 0);

  const message =
    items.length === 1
      ? t("storage_manager.delete_confirm", { name: items[0].name })
      : t("storage_manager.delete_confirm_many", { count: items.length });
  const folderNote = folders.length ? ` ${plural(t, "storage_manager.delete_folder_note", inside)}` : "";

  return (
    <AlertConfirm
      open={items.length > 0}
      title={t(folders.length ? "storage_manager.delete_folder_title" : "storage_manager.delete_file_title")}
      message={message + folderNote}
      confirmText={mutations.remove.isPending ? t("storage_manager.deleting") : t("storage_manager.delete")}
      cancelText={t("storage_manager.cancel")}
      onCancel={() => !mutations.remove.isPending && dialogs.close()}
      onConfirm={() =>
        mutations.remove.mutate(items, {
          onSuccess: () => {
            selection.clear();
            dialogs.close();
          },
        })
      }
    />
  );
}
