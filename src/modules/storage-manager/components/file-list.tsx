"use client";

import {
  Folder,
  FolderOpen,
  MoreVertical,
  Eye,
  Edit2,
  Trash2,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useFolderContents, useFilesInFolder } from "../hooks/useFolderQueries";
import { AlertConfirm } from "@/components/alert-confirm";
import { useQueryClient } from "@tanstack/react-query";
import { foldersApi } from "@/modules/storage-manager/api/folders";
import { filesApi } from "@/modules/storage-manager/api/files";
import { RenameItemDialog } from "@/modules/storage-manager/components/rename-item-dialog";
import TableUpload from "@/modules/storage-manager/components/file-upload/table-upload";
import {
  FilePreviewDialog,
  CategoryIcon,
  getCategory,
  type PreviewFile,
} from "./file-preview-dialog";
import { useTranslation } from "@/context/i18n-context";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyMedia,
} from "@/components/ui/empty";

interface FileListProps {
  folderId?: string;
}

type FolderItem = {
  type: "folder";
  id: string;
  name: string;
  updated_at: string;
  size: number;
  color: string | null;
  file_type?: undefined;
  url?: undefined;
};

type FileItem = {
  type: "file";
  id: string;
  name: string;
  updated_at: string;
  size: number;
  color: null;
  file_type: string;
  url: string;
};

type Item = FolderItem | FileItem;

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

function FileIcon({ item }: { item: FileItem }) {
  const cat = getCategory(item.file_type);
  if (cat === "image") {
    return (
      <div className="size-9 shrink-0 rounded overflow-hidden border bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.url}
          alt={item.name}
          className="size-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
            (
              e.currentTarget.nextSibling as HTMLElement | null
            )?.removeAttribute("hidden");
          }}
        />
        <CategoryIcon
          type={item.file_type}
          className="size-5 text-muted-foreground hidden"
        />
      </div>
    );
  }
  return (
    <CategoryIcon
      type={item.file_type}
      className="size-5 shrink-0 text-muted-foreground"
    />
  );
}

export function FileList({ folderId }: FileListProps) {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { data: foldersData, isLoading: foldersLoading } =
    useFolderContents(folderId);
  const { data: filesData, isLoading: filesLoading } =
    useFilesInFolder(folderId);

  const isLoading = foldersLoading || (!!folderId && filesLoading);

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<Item | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [renameTarget, setRenameTarget] = React.useState<Item | null>(null);
  const [renaming, setRenaming] = React.useState(false);
  const [previewFile, setPreviewFile] = React.useState<PreviewFile | null>(
    null,
  );

  const formatDateStr = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      // eslint-disable-next-line react-hooks/purity
      const diff = Date.now() - date.getTime();
      const seconds = Math.floor(diff / 1000);
      if (seconds < 60) return t("storage_manager.time_ago.just_now");
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60)
        return t("storage_manager.time_ago.min", { count: minutes });
      const hours = Math.floor(minutes / 60);
      if (hours < 24)
        return t("storage_manager.time_ago.hours", { count: hours });
      const days = Math.floor(hours / 24);
      if (days < 30) return t("storage_manager.time_ago.days", { count: days });
      return date.toLocaleDateString(locale === "es" ? "es" : "en", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const handleFolderClick = (id: string) => {
    router.push(`/${locale}/storage-manager?id=${id}`);
  };

  const handleFileClick = (item: FileItem) => {
    setPreviewFile({
      id: item.id,
      name: item.name,
      type: item.file_type,
      url: item.url,
      size: item.size,
    });
  };

  const subfolderItems: FolderItem[] = (foldersData?.data || []).map(
    (folder) => ({
      type: "folder" as const,
      id: folder.id,
      name: folder.attributes.name,
      updated_at: folder.attributes.updated_at,
      size: folder.attributes.size,
      color: folder.attributes.color,
    }),
  );

  const fileItems: FileItem[] = (filesData?.data || []).map((file) => ({
    type: "file" as const,
    id: file.id,
    name: file.attributes.name,
    updated_at: file.attributes.updated_at,
    size: file.attributes.size,
    color: null,
    file_type: file.attributes.file_type,
    url: file.attributes.url,
  }));

  const items: Item[] = [...subfolderItems, ...fileItems];

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["folder-contents", folderId],
      }),
      queryClient.invalidateQueries({ queryKey: ["folder-files", folderId] }),
    ]);
  };

  const onRename = (item: Item) => {
    setRenameTarget(item);
    setRenameOpen(true);
  };

  const submitRename = async (newName: string) => {
    if (!renameTarget) return;
    setRenaming(true);
    try {
      const trimmed = newName.trim();
      if (!trimmed || trimmed === renameTarget.name) {
        setRenameOpen(false);
        setRenameTarget(null);
        return;
      }
      if (renameTarget.type === "folder") {
        await foldersApi.update(renameTarget.id, { name: trimmed });
      } else {
        await filesApi.update(renameTarget.id, { name: trimmed });
      }
      await refresh();
      setRenameOpen(false);
      setRenameTarget(null);
    } catch (e) {
      console.error("Error al renombrar", e);
    } finally {
      setRenaming(false);
    }
  };

  const requestDelete = (item: Item) => {
    setSelectedItem(item);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedItem) return;
    setDeleting(true);
    try {
      if (selectedItem.type === "folder") {
        await foldersApi.delete(selectedItem.id);
      } else {
        await filesApi.delete(selectedItem.id);
      }
      setConfirmOpen(false);
      setSelectedItem(null);
      await refresh();
    } catch (e) {
      console.error("Error al eliminar", e);
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    if (deleting) return;
    setConfirmOpen(false);
    setSelectedItem(null);
  };

  if (isLoading) {
    return (
      <div className="border rounded-xl bg-card overflow-hidden shadow-xs p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b pb-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-lg" />
              <Skeleton className="h-4 w-44" />
            </div>
            <Skeleton className="h-4 w-24 hidden sm:block" />
            <Skeleton className="h-4 w-16 hidden md:block" />
            <Skeleton className="size-8 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-xl overflow-hidden bg-card shadow-xs">
        {/* Header */}
        <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_180px_120px_48px] gap-4 p-4 border-b bg-muted/40 font-semibold text-xs uppercase tracking-wider text-muted-foreground">
          <div>{t("storage_manager.name_col")}</div>
          <div className="hidden sm:block">{t("storage_manager.date_col")}</div>
          <div className="hidden sm:block text-right sm:text-left">
            {t("storage_manager.size_col")}
          </div>
          <div className="text-right"></div>
        </div>

        {/* Content */}
        <div className="divide-y divide-border/60">
          {items.length === 0 && (
            <div className="py-12 px-4">
              <Empty className="border-0 bg-transparent p-0">
                <EmptyMedia>
                  <FolderOpen className="size-10 text-muted-foreground/60" />
                </EmptyMedia>
                <EmptyHeader>
                  <EmptyTitle>{t("storage_manager.empty_folder")}</EmptyTitle>
                  <EmptyDescription>
                    {t("storage_manager.empty_folder_desc")}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          )}

          {items.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_180px_120px_48px] gap-4 px-4 py-3 hover:bg-muted/50 transition-colors items-center group"
            >
              {/* Nombre */}
              <div
                className="flex items-center gap-3 cursor-pointer min-w-0"
                onClick={() => {
                  if (item.type === "folder") handleFolderClick(item.id);
                  else handleFileClick(item);
                }}
              >
                {item.type === "folder" ? (
                  <Folder
                    className="size-5 shrink-0 transition-transform group-hover:scale-105"
                    style={{ color: item.color || "#3b82f6" }}
                  />
                ) : (
                  <FileIcon item={item} />
                )}
                <span className="font-medium text-sm truncate text-foreground group-hover:text-primary transition-colors">
                  {item.name}
                </span>
              </div>

              {/* Fecha */}
              <div className="text-xs text-muted-foreground hidden sm:block">
                {formatDateStr(item.updated_at)}
              </div>

              {/* Tamaño */}
              <div className="text-xs text-muted-foreground hidden sm:block">
                {item.size ? formatFileSize(item.size) : "-"}
              </div>

              {/* Acciones */}
              <div className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 transition-opacity"
                    >
                      <MoreVertical className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    {item.type === "file" && (
                      <DropdownMenuItem onClick={() => handleFileClick(item)}>
                        <Eye className="size-4 mr-2 text-muted-foreground" />
                        <span>{t("storage_manager.preview")}</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => onRename(item)}>
                      <Edit2 className="size-4 mr-2 text-muted-foreground" />
                      <span>{t("storage_manager.rename")}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => requestDelete(item)}
                    >
                      <Trash2 className="size-4 mr-2" />
                      <span>{t("storage_manager.delete")}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>

        {folderId && (
          <div className="p-4 border-t bg-muted/20">
            <TableUpload folderId={folderId} />
          </div>
        )}

        <RenameItemDialog
          open={renameOpen}
          onOpenChange={(open) => {
            setRenameOpen(open);
            if (!open && !renaming) setRenameTarget(null);
          }}
          defaultValue={renameTarget?.name || ""}
          title={
            renameTarget
              ? renameTarget.type === "folder"
                ? t("storage_manager.rename_folder_title")
                : t("storage_manager.rename_file_title")
              : t("storage_manager.rename")
          }
          description={
            renameTarget
              ? t("storage_manager.rename_desc", { name: renameTarget.name })
              : undefined
          }
          loading={renaming}
          onSubmit={submitRename}
        />

        <AlertConfirm
          open={confirmOpen}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
          title={
            selectedItem
              ? selectedItem.type === "folder"
                ? t("storage_manager.delete_folder_title")
                : t("storage_manager.delete_file_title")
              : t("storage_manager.delete")
          }
          message={
            selectedItem
              ? t("storage_manager.delete_confirm", { name: selectedItem.name })
              : ""
          }
          confirmText={
            deleting
              ? t("storage_manager.deleting")
              : t("storage_manager.delete")
          }
          cancelText={t("storage_manager.cancel")}
        />
      </div>

      <FilePreviewDialog
        open={!!previewFile}
        file={previewFile}
        onOpenChange={(open) => {
          if (!open) setPreviewFile(null);
        }}
      />
    </>
  );
}
