import { useTranslation } from "@/context/i18n-context";
import { useFileTypeLabel } from "../file-preview/file-preview-helpers";
import type { StorageItem } from "../../types/items";
import { plural } from "../../utils/plural";

/** Second line under the name: what the item is, or where it lives when searching across folders. */
export function useItemMeta(item: StorageItem, global: boolean) {
  const { t } = useTranslation();
  const typeLabel = useFileTypeLabel(item.type === "file" ? item.file_type : "");

  if (global && item.type === "file") {
    return t("storage_manager.in_folder", { name: item.folder_name ?? t("storage_manager.all_files") });
  }
  if (item.type === "folder") {
    return plural(t, "storage_manager.items_count", item.items_count ?? 0);
  }
  return typeLabel;
}
