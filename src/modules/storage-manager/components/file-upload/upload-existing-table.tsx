"use client";

import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type FileMetadata } from "@/hooks/use-file-upload";
import { useTranslation } from "@/context/i18n-context";
import { UploadExistingRow } from "./upload-existing-row";

interface Props {
  files: FileMetadata[];
  onPreview: (f: FileMetadata) => void;
  onPrivacy: (id: number) => void;
  onDelete: (id: string) => void;
}

export function UploadExistingTable({ files, onPreview, onPrivacy, onDelete }: Props) {
  const { t } = useTranslation();
  if (files.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold tracking-tight text-foreground">
        {t("storage_manager.files")} ({files.length})
      </h3>
      <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="text-xs uppercase tracking-wider bg-muted/40">
              <TableHead className="h-9 font-semibold">{t("storage_manager.name_col")}</TableHead>
              <TableHead className="h-9 font-semibold">{t("storage_manager.types.file")}</TableHead>
              <TableHead className="h-9 font-semibold">{t("storage_manager.size_col")}</TableHead>
              <TableHead className="h-9 w-[140px] text-end font-semibold">{t("storage_manager.actions_col")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((f) => (
              <UploadExistingRow key={f.id} file={f} onPreview={onPreview} onPrivacy={onPrivacy} onDelete={onDelete} />
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

