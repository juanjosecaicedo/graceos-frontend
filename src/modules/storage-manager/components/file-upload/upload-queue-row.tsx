"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Loader2, RefreshCwIcon, Trash2, TriangleAlert } from "lucide-react";
import { formatBytes } from "@/hooks/use-file-upload";
import { useTranslation } from "@/context/i18n-context";
import { FileUploadItem } from "../../types/upload";
import { getFileCategoryIcon, useFileCategoryLabel } from "./upload-file-icon";

interface Props {
  item: FileUploadItem;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

export function UploadQueueRow({ item, onRetry, onRemove }: Props) {
  const { t } = useTranslation();
  const label = useFileCategoryLabel(item.file);

  return (
    <TableRow className="hover:bg-muted/40">
      <TableCell className="py-2.5 ps-3">
        <div className="flex items-center gap-3">
          <div className="size-8 shrink-0 flex items-center justify-center">{getFileCategoryIcon(item.file)}</div>
          <div className="flex flex-col min-w-0">
            <span className="truncate text-sm font-medium text-foreground">{item.file.name}</span>
            {item.status === "uploading" && <Progress value={item.progress} className="h-1.5 w-36 mt-1" />}
          </div>
        </div>
      </TableCell>
      <TableCell className="py-2.5">
        <Badge variant="secondary" className="text-xs font-normal">{label}</Badge>
      </TableCell>
      <TableCell className="py-2.5 text-xs text-muted-foreground">{formatBytes(item.file.size)}</TableCell>
      <TableCell className="py-2.5">
        {item.status === "uploading" && (
          <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5 flex items-center gap-1.5 w-fit">
            <Loader2 className="size-3 animate-spin text-primary" />
            <span>{Math.round(item.progress)}%</span>
          </Badge>
        )}
        {item.status === "completed" && (
          <Badge variant="outline" className="text-emerald-600 border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/30 flex items-center gap-1.5 w-fit">
            <CheckCircle2 className="size-3 text-emerald-600" />
            <span>{t("storage_manager.upload_complete")}</span>
          </Badge>
        )}
        {item.status === "error" && (
          <Badge variant="destructive" className="flex items-center gap-1 w-fit">
            <TriangleAlert className="size-3" />
            <span>Error</span>
          </Badge>
        )}
        {item.status === "queued" && (
          <Badge variant="secondary" className="text-muted-foreground w-fit">
            {t("storage_manager.queued")}
          </Badge>
        )}
      </TableCell>
      <TableCell className="py-2.5 pe-3">
        <div className="flex items-center gap-1 justify-end">
          {item.status === "error" ? (
            <Button onClick={() => onRetry(item.id)} variant="destructive" size="icon" className="size-8">
              <RefreshCwIcon className="size-3.5" />
            </Button>
          ) : (
            <Button onClick={() => onRemove(item.id)} variant="ghost" size="icon" className="size-8">
              <Trash2 className="size-3.5" />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

