"use client";

import Link from "next/link";
import { Download, Eye, FolderInput, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { useFileTypeLabel } from "../file-preview/file-preview-helpers";
import { formatDateTime, formatFileSize } from "../../utils/formatters";
import type { FileItem } from "../../types/items";
import { ItemThumb } from "./item-thumb";
import { DetailsAccess } from "./details-access";

function FileDetails({ file, className }: { file: FileItem; className?: string }) {
  const { t, locale } = useTranslation();
  const { selection, dialogs, can } = useStorage();
  const typeLabel = useFileTypeLabel(file.file_type);
  const rows = [
    [t("storage_manager.size_col"), formatFileSize(file.size)],
    [t("storage_manager.date_col"), formatDateTime(file.updated_at, locale)],
    [t("storage_manager.details.location"), file.folder_name ?? t("storage_manager.all_files")],
    [t("storage_manager.owner_col"), file.owner_church_name ?? "—"],
  ];

  return (
    <aside aria-label={t("storage_manager.details.title")} className={cn("flex flex-col overflow-hidden rounded-xl border bg-card lg:sticky lg:top-20", className)}>
      <div className="relative">
        <div className="h-44 [&>*]:size-full [&>*]:rounded-none">
          <ItemThumb item={file} size="lg" />
        </div>
        <Button variant="secondary" size="icon" className="absolute right-2 top-2 size-8" onClick={() => selection.focus(null)} aria-label={t("storage_manager.details.close")}>
          <X className="size-4" />
        </Button>
      </div>
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-1">
          <h2 className="break-words text-[15px] font-semibold leading-snug">{file.name}</h2>
          <p className="text-xs text-muted-foreground">{typeLabel}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button size="sm" onClick={() => dialogs.openPreview(file.key)}>
            <Eye /> {t("storage_manager.preview")}
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link href={`/api/files/${file.id}/download`} target="_blank">
              <Download /> {t("storage_manager.download")}
            </Link>
          </Button>
        </div>
        <dl className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <DetailsAccess file={file} />
        <div className="flex flex-col gap-0.5 border-t pt-3">
          {can("edit", file) && (
            <>
              <Button variant="ghost" size="sm" className="justify-start" onClick={() => dialogs.openMove([file])}>
                <FolderInput /> {t("storage_manager.actions.move")}
              </Button>
              <Button variant="ghost" size="sm" className="justify-start" onClick={() => dialogs.openRename(file)}>
                <Pencil /> {t("storage_manager.rename")}
              </Button>
            </>
          )}
          {can("delete", file) && (
            <Button variant="ghost" size="sm" className="justify-start text-destructive hover:text-destructive" onClick={() => dialogs.openDelete([file])}>
              <Trash2 /> {t("storage_manager.delete")}
            </Button>
          )}
        </div>
      </div>
    </aside>
  );
}

export function DetailsPanel() {
  const { selection } = useStorage();
  const focused = selection.focused;
  return focused?.type === "file" ? <FileDetails file={focused} /> : null;
}

export { FileDetails };
