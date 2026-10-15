'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Download,
  FileArchiveIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  HeadphonesIcon,
  ImageIcon,
  VideoIcon,
  FileIcon,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/context/i18n-context';

export interface PreviewFile {
  id: string | number;
  name: string;
  type: string;
  url: string;
  size?: number;
}

interface FilePreviewDialogProps {
  open: boolean;
  file: PreviewFile | null;
  onOpenChange: (open: boolean) => void;
}

/* ─── helpers ────────────────────────────────────────────────── */

export function getCategory(type: string): 'image' | 'video' | 'audio' | 'pdf' | 'text' | 'office' | 'archive' | 'other' {
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  if (type.includes('pdf')) return 'pdf';
  if (type.includes('text') || type.includes('json') || type.includes('xml') || type.includes('javascript')) return 'text';
  if (type.includes('word') || type.includes('doc') || type.includes('presentation') || type.includes('powerpoint') || type.includes('excel') || type.includes('sheet')) return 'office';
  if (type.includes('zip') || type.includes('rar') || type.includes('tar') || type.includes('7z') || type.includes('gz')) return 'archive';
  return 'other';
}

function useFileTypeLabel(type: string): string {
  const { t } = useTranslation();
  const cat = getCategory(type);
  if (cat === 'image') return t("storage_manager.types.image");
  if (cat === 'video') return t("storage_manager.types.video");
  if (cat === 'audio') return t("storage_manager.types.audio");
  if (cat === 'pdf') return t("storage_manager.types.pdf");
  if (cat === 'text') {
    if (type.includes('json')) return t("storage_manager.types.json");
    if (type.includes('xml')) return t("storage_manager.types.xml");
    return t("storage_manager.types.text");
  }
  if (cat === 'office') {
    if (type.includes('excel') || type.includes('sheet')) return t("storage_manager.types.excel");
    if (type.includes('presentation') || type.includes('powerpoint')) return t("storage_manager.types.powerpoint");
    return t("storage_manager.types.word");
  }
  if (cat === 'archive') return t("storage_manager.types.archive");
  return t("storage_manager.types.file");
}

export function CategoryIcon({ type, className }: { type: string; className?: string }) {
  const cat = getCategory(type);
  const props = { className: className ?? 'size-10 text-muted-foreground' };
  if (cat === 'image') return <ImageIcon {...props} />;
  if (cat === 'video') return <VideoIcon {...props} />;
  if (cat === 'audio') return <HeadphonesIcon {...props} />;
  if (cat === 'pdf') return <FileTextIcon {...props} />;
  if (cat === 'text') return <FileTextIcon {...props} />;
  if (cat === 'office') return <FileSpreadsheetIcon {...props} />;
  if (cat === 'archive') return <FileArchiveIcon {...props} />;
  return <FileIcon {...props} />;
}

/* ─── content renderers ──────────────────────────────────────── */

function ImagePreview({ file }: { file: PreviewFile }) {
  return (
    <div className="flex items-center justify-center max-w-2xl max-h-[65vh] overflow-auto rounded-md bg-muted/30 p-2 border">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={file.url}
        alt={file.name}
        className="max-h-[65vh] object-contain rounded-md shadow-xs"
      />
    </div>
  );
}

function VideoPreview({ file }: { file: PreviewFile }) {
  return (
    <div className="flex items-center justify-center rounded-md bg-black overflow-hidden border">
      <video
        src={file.url}
        controls
        className="max-w-full max-h-[65vh] rounded-md"
        preload="metadata"
      />
    </div>
  );
}

function AudioPreview({ file }: { file: PreviewFile }) {
  return (
    <div className="flex flex-col items-center gap-6 py-10 px-4 min-h-[200px] bg-muted/30 rounded-md border">
      <HeadphonesIcon className="size-16 text-muted-foreground" />
      <audio src={file.url} controls className="w-full max-w-sm" preload="metadata" />
    </div>
  );
}

function PdfPreview({ file }: { file: PreviewFile }) {
  return (
    <div className="rounded-md overflow-hidden border" style={{ height: '65vh' }}>
      <iframe
        src={`${file.url}#toolbar=1&navpanes=0`}
        title={file.name}
        className="w-full h-full border-0"
      />
    </div>
  );
}

function TextPreview({ file }: { file: PreviewFile }) {
  const { t } = useTranslation();
  const { data: content, isFetching: loading, error } = useQuery({
    queryKey: ['storage-manager', 'file-text-preview', file.url],
    queryFn: async () => {
      const r = await fetch(file.url);
      if (!r.ok) throw new Error('Error');
      return r.text();
    },
  });

  if (loading) return <div className="flex items-center justify-center py-16"><Loader2 className="size-8 animate-spin text-muted-foreground" /></div>;
  if (error) return <FallbackPreview file={file} message={t("storage_manager.preview_text_error")} />;

  return (
    <div className="rounded-md border bg-muted/30 overflow-auto max-h-[65vh]">
      <pre className="p-4 text-xs leading-relaxed whitespace-pre-wrap wrap-break-word font-mono">
        {content}
      </pre>
    </div>
  );
}

function OfficePreview({ file }: { file: PreviewFile }) {
  const { t } = useTranslation();
  const viewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(window.location.origin + file.url)}&embedded=true`;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-md overflow-hidden border" style={{ height: '65vh' }}>
        <iframe
          src={viewerUrl}
          title={file.name}
          className="w-full h-full border-0"
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
      </div>
      <p className="text-xs text-muted-foreground text-center">
        {t("storage_manager.preview_office_note")}
      </p>
    </div>
  );
}

function FallbackPreview({ file, message }: { file: PreviewFile; message?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center min-h-[200px] bg-muted/30 rounded-md border">
      <CategoryIcon type={file.type} className="size-14 text-muted-foreground" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">{file.name}</p>
        <p className="text-xs text-muted-foreground">
          {message ?? t("storage_manager.preview_fallback_msg")}
        </p>
      </div>
      <Button asChild variant="outline" size="sm">
        <Link href={`/api/files/${file.id}/download`} target="_blank">
          <Download className="size-4 mr-2" />
          {t("storage_manager.download_file")}
        </Link>
      </Button>
    </div>
  );
}

function PreviewContent({ file }: { file: PreviewFile }) {
  const cat = getCategory(file.type);
  if (cat === 'image') return <ImagePreview file={file} />;
  if (cat === 'video') return <VideoPreview file={file} />;
  if (cat === 'audio') return <AudioPreview file={file} />;
  if (cat === 'pdf') return <PdfPreview file={file} />;
  if (cat === 'text') return <TextPreview file={file} />;
  if (cat === 'office') return <OfficePreview file={file} />;
  return <FallbackPreview file={file} />;
}

/* ─── main dialog ────────────────────────────────────────────── */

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

