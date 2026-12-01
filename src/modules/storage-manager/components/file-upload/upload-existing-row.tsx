"use client";

import Image from "next/image";
import Link from "next/link";
import { TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Eye, Shield, Trash2 } from "lucide-react";
import { formatBytes, type FileMetadata } from "@/hooks/use-file-upload";
import { useTranslation } from "@/context/i18n-context";
import { getFileCategoryIcon, useFileCategoryLabel } from "./upload-file-icon";

interface Props {
  file: FileMetadata;
  onPreview: (f: FileMetadata) => void;
  onPrivacy: (id: number) => void;
  onDelete: (id: string) => void;
}

export function UploadExistingRow({ file, onPreview, onPrivacy, onDelete }: Props) {
  const { t } = useTranslation();
  const label = useFileCategoryLabel(file);
  const isImage = file.type?.startsWith("image/");
  const isVideo = file.type?.startsWith("video/");
  const isAudio = file.type?.startsWith("audio/");

  return (
    <TableRow className="hover:bg-muted/40">
      <TableCell className="py-2.5 ps-3">
        <div className="flex items-center gap-3 min-w-0">
          {isImage ? (
            <Image src={file.url} alt={file.name} width={36} height={36} unoptimized className="size-9 rounded-md object-cover border shrink-0" />
          ) : isVideo ? (
            <video src={file.url} className="size-9 rounded-md border bg-black object-cover shrink-0" muted preload="metadata" />
          ) : isAudio ? (
            <audio src={file.url} className="max-w-[140px]" controls preload="none" />
          ) : (
            getFileCategoryIcon(file)
          )}
          <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
        </div>
      </TableCell>
      <TableCell className="py-2.5">
        <Badge variant="secondary" className="text-xs font-normal">{label}</Badge>
      </TableCell>
      <TableCell className="py-2.5 text-xs text-muted-foreground">{formatBytes(file.size)}</TableCell>
      <TableCell className="py-2.5 pe-3">
        <div className="flex items-center justify-end gap-1">
          <Button variant="ghost" size="icon" className="size-8" onClick={() => onPreview(file)} title={t("storage_manager.preview")}>
            <Eye className="size-4" />
          </Button>
          <Button variant="outline" size="icon" className="size-8" onClick={() => onPrivacy(Number(file.id))} title={t("storage_manager.privacy")}>
            <Shield className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" className="size-8" asChild>
            <Link href={`/api/files/${file.id}/download`} target="_blank">
              <Download className="size-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="size-8 text-destructive hover:text-destructive" onClick={() => onDelete(file.id)}>
            <Trash2 className="size-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

