'use client';

import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/context/i18n-context';
import { PreviewFile } from './file-preview-media';
import { CategoryIcon } from './file-preview-helpers';

export function TextPreview({ file }: { file: PreviewFile }) {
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
      <pre className="p-4 text-xs leading-relaxed whitespace-pre-wrap wrap-break-word font-mono">{content}</pre>
    </div>
  );
}

export function OfficePreview({ file }: { file: PreviewFile }) {
  const { t } = useTranslation();
  const viewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(window.location.origin + file.url)}&embedded=true`;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-md overflow-hidden border" style={{ height: '65vh' }}>
        <iframe src={viewerUrl} title={file.name} className="w-full h-full border-0" sandbox="allow-scripts allow-same-origin allow-popups" />
      </div>
      <p className="text-xs text-muted-foreground text-center">{t("storage_manager.preview_office_note")}</p>
    </div>
  );
}

export function FallbackPreview({ file, message }: { file: PreviewFile; message?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center min-h-[200px] bg-muted/30 rounded-md border">
      <CategoryIcon type={file.type} className="size-14 text-muted-foreground" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">{file.name}</p>
        <p className="text-xs text-muted-foreground">{message ?? t("storage_manager.preview_fallback_msg")}</p>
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

