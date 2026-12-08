"use client";

import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/hooks/use-file-upload";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  isDragging: boolean;
  maxSize: number;
  maxFiles: number;
  openFileDialog: () => void;
  inputProps: React.InputHTMLAttributes<HTMLInputElement>;
  dragHandlers: {
    onDragEnter?: (e: React.DragEvent<HTMLElement>) => void;
    onDragLeave?: (e: React.DragEvent<HTMLElement>) => void;
    onDragOver?: (e: React.DragEvent<HTMLElement>) => void;
    onDrop?: (e: React.DragEvent<HTMLElement>) => void;
  };
}

export function UploadDropzone({
  isDragging,
  maxSize,
  maxFiles,
  openFileDialog,
  inputProps,
  dragHandlers,
}: Props) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "relative rounded-xl border-2 border-dashed p-8 text-center transition-all bg-card/40",
        isDragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-muted-foreground/25 hover:border-primary/50"
      )}
      onDragEnter={dragHandlers.onDragEnter}
      onDragLeave={dragHandlers.onDragLeave}
      onDragOver={dragHandlers.onDragOver}
      onDrop={dragHandlers.onDrop}
    >
      <input {...inputProps} className="sr-only" />
      <div className="flex flex-col items-center gap-3">
        <div
          className={cn(
            "flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors",
            isDragging && "bg-primary text-primary-foreground"
          )}
        >
          <Upload className="size-6" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground">
            {t("storage_manager.drag_drop_title")}{" "}
            <button
              type="button"
              onClick={openFileDialog}
              className="font-semibold cursor-pointer underline-offset-4 text-primary hover:underline"
            >
              {t("storage_manager.drag_drop_desc")}
            </button>
          </p>
          <p className="text-xs text-muted-foreground">
            {t("storage_manager.upload_limits", { size: formatBytes(maxSize, 0), count: maxFiles })}
          </p>
        </div>
      </div>
    </div>
  );
}

