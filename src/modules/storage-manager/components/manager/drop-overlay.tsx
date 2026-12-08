"use client";

import { useState, type DragEvent, type ReactNode } from "react";
import { Upload } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { isGlobalView } from "../../types/view";

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes("Files");

/** Files dropped anywhere on the listing open the upload dialog with them already queued. */
export function DropOverlay({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { view, path, dialogs, canUpload } = useStorage();
  const [depth, setDepth] = useState(0);
  const enabled = canUpload && !isGlobalView(view);

  if (!enabled) return <div className="relative flex flex-1 flex-col">{children}</div>;

  const target = path.current?.name ?? t("storage_manager.all_files");

  return (
    <div
      className="relative flex flex-1 flex-col"
      onDragEnter={(e) => hasFiles(e) && setDepth((d) => d + 1)}
      onDragLeave={(e) => hasFiles(e) && setDepth((d) => Math.max(0, d - 1))}
      onDragOver={(e) => hasFiles(e) && e.preventDefault()}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setDepth(0);
        dialogs.openUpload(Array.from(e.dataTransfer.files));
      }}
    >
      {children}
      {depth > 0 && (
        <div className="pointer-events-none absolute inset-2 z-10 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary bg-background/90">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Upload className="size-6" />
          </span>
          <span className="text-sm font-medium">{t("storage_manager.drop_to_upload", { name: target })}</span>
        </div>
      )}
    </div>
  );
}
