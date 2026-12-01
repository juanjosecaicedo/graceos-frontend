'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/context/i18n-context';
import { PreviewFile } from './file-preview/file-preview-media';
import { getCategory, useFileTypeLabel, CategoryIcon } from './file-preview/file-preview-helpers';
import { PreviewContent } from './file-preview/file-preview-content';

export type { PreviewFile };
export { getCategory, CategoryIcon };

interface FilePreviewDialogProps {
  open: boolean;
  file: PreviewFile | null;
  onOpenChange: (open: boolean) => void;
}

export function FilePreviewDialog({ open, file, onOpenChange }: FilePreviewDialogProps) {
  const { t } = useTranslation();
  const typeLabel = useFileTypeLabel(file?.type || '');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-full gap-4">
        <DialogHeader className="pb-0">
          <div className="flex flex-wrap items-start justify-between gap-3 pr-6">
            <div className="flex items-center gap-2 min-w-0">
              {file && <CategoryIcon type={file.type} className="size-5 text-muted-foreground shrink-0" />}
              <DialogTitle className="truncate text-base font-semibold leading-tight max-w-[20rem]">
                {file?.name ?? t("storage_manager.preview")}
              </DialogTitle>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {file && (
                <Badge variant="secondary" className="text-xs">
                  {typeLabel}
                </Badge>
              )}
              {file && (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/api/files/${file.id}/download`} target="_blank">
                    <Download className="size-3.5 mr-1.5" />
                    {t("storage_manager.download")}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="mt-1">
          {file ? (
            <PreviewContent file={file} />
          ) : (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="size-8 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
