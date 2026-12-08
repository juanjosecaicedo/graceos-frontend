"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { PreviewContent } from "../file-preview/file-preview-content";
import type { FileItem } from "../../types/items";

/** Large viewer that steps through the files of the current listing. */
export function FileViewer() {
  const { t } = useTranslation();
  const { data, dialogs, selection } = useStorage();
  const key = dialogs.of("preview")?.fileKey;
  const files = data.items.filter((i): i is FileItem => i.type === "file");
  const index = files.findIndex((f) => f.key === key);
  const file = files[index];

  const step = (delta: number) => {
    const next = files[(index + delta + files.length) % files.length];
    dialogs.openPreview(next.key);
    selection.focus(next.key);
  };

  return (
    <Dialog open={Boolean(file)} onOpenChange={(o) => !o && dialogs.close()}>
      <DialogContent
        className="flex max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-6xl flex-col gap-3 sm:max-w-6xl"
        onKeyDown={(e) => {
          if (files.length < 2) return;
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="flex flex-wrap items-center gap-3 pr-8">
          <DialogTitle className="min-w-0 flex-1 truncate text-base">{file?.name}</DialogTitle>
          <DialogDescription className="text-sm">
            {t("storage_manager.viewer.position", { current: index + 1, total: files.length })}
          </DialogDescription>
          {file && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/api/files/${file.id}/download`} target="_blank">
                <Download /> {t("storage_manager.download")}
              </Link>
            </Button>
          )}
        </div>
        <div className="flex min-h-0 flex-1 items-center gap-3">
          <Button variant="secondary" size="icon" className="shrink-0 rounded-full" onClick={() => step(-1)} disabled={files.length < 2} aria-label={t("storage_manager.viewer.previous")}>
            <ChevronLeft />
          </Button>
          <div className="flex min-w-0 flex-1 justify-center">
            {file && <PreviewContent file={{ id: file.id, name: file.name, type: file.file_type, url: file.url, size: file.size }} />}
          </div>
          <Button variant="secondary" size="icon" className="shrink-0 rounded-full" onClick={() => step(1)} disabled={files.length < 2} aria-label={t("storage_manager.viewer.next")}>
            <ChevronRight />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
