"use client";

import { useParams, useRouter } from "next/navigation";
import { useFolderContents, useFilesInFolder } from "../hooks/useFolderQueries";
import { AlertConfirm } from "@/components/alert-confirm";
import { RenameItemDialog } from "@/modules/storage-manager/components/rename-item-dialog";
import TableUpload from "@/modules/storage-manager/components/file-upload/table-upload";
import { FilePreviewDialog } from "./file-preview-dialog";
import { useTranslation } from "@/context/i18n-context";
import { Item, FolderItem, FileItem } from "../types/items";
import { FileListSkeleton } from "./file-list-skeleton";
import { FileListEmpty } from "./file-list-empty";
import { FileListRow } from "./file-list-row";
import { useFileListActions } from "../hooks/useFileListActions";

export function FileList({ folderId }: { folderId?: string }) {
  const router = useRouter();
  const { locale } = useParams<{ locale: string }>();
  const { t } = useTranslation();
  const { data: foldersData, isLoading: foldersLoading } = useFolderContents(folderId);
  const { data: filesData, isLoading: filesLoading } = useFilesInFolder(folderId);
  const act = useFileListActions(folderId);

  if (foldersLoading || (folderId && filesLoading)) return <FileListSkeleton />;

  const subfolders: FolderItem[] = (foldersData?.data || []).map((f) => ({
    type: "folder" as const,
    id: f.id,
    name: f.attributes.name,
    updated_at: f.attributes.updated_at,
    size: f.attributes.size,
    color: f.attributes.color,
  }));
  const files: FileItem[] = (filesData?.data || []).map((f) => ({
    type: "file" as const,
    id: f.id,
    name: f.attributes.name,
    updated_at: f.attributes.updated_at,
    size: f.attributes.size,
    color: null,
    file_type: f.attributes.file_type,
    url: f.attributes.url,
  }));
  const items: Item[] = [...subfolders, ...files];

  return (
    <>
      <div className="border rounded-xl overflow-hidden bg-card shadow-xs">
        <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_180px_120px_48px] gap-4 p-4 border-b bg-muted/40 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
          <div>{t("storage_manager.name_col")}</div>
          <div className="hidden sm:block">{t("storage_manager.date_col")}</div>
          <div className="hidden sm:block text-right sm:text-left">{t("storage_manager.size_col")}</div>
          <div className="text-right" />
        </div>
        <div className="divide-y divide-border/60">
          {items.length === 0 ? <FileListEmpty /> : items.map((item) => (
            <FileListRow
              key={`${item.type}-${item.id}`}
              item={item}
              locale={locale}
              onFolderClick={(id) => router.push(`/${locale}/storage-manager?id=${id}`)}
              onFileClick={(f) => act.setPreviewFile({ id: f.id, name: f.name, type: f.file_type, url: f.url, size: f.size })}
              onRename={(target) => { act.setRenameTarget(target); act.setRenameOpen(true); }}
              onDelete={(target) => { act.setSelectedItem(target); act.setConfirmOpen(true); }}
            />
          ))}
        </div>
        {folderId && <div className="p-4 border-t bg-muted/20"><TableUpload folderId={folderId} /></div>}
        <RenameItemDialog
          open={act.renameOpen}
          onOpenChange={(op) => { act.setRenameOpen(op); if (!op && !act.renaming) act.setRenameTarget(null); }}
          defaultValue={act.renameTarget?.name || ""}
          title={act.renameTarget?.type === "folder" ? t("storage_manager.rename_folder_title") : t("storage_manager.rename_file_title")}
          description={act.renameTarget ? t("storage_manager.rename_desc", { name: act.renameTarget.name }) : undefined}
          loading={act.renaming}
          onSubmit={act.submitRename}
        />
        <AlertConfirm
          open={act.confirmOpen}
          onConfirm={act.confirmDelete}
          onCancel={() => !act.deleting && act.setConfirmOpen(false)}
          title={act.selectedItem?.type === "folder" ? t("storage_manager.delete_folder_title") : t("storage_manager.delete_file_title")}
          message={act.selectedItem ? t("storage_manager.delete_confirm", { name: act.selectedItem.name }) : ""}
          confirmText={act.deleting ? t("storage_manager.deleting") : t("storage_manager.delete")}
          cancelText={t("storage_manager.cancel")}
        />
      </div>
      <FilePreviewDialog open={Boolean(act.previewFile)} file={act.previewFile} onOpenChange={(op) => !op && act.setPreviewFile(null)} />
    </>
  );
}
