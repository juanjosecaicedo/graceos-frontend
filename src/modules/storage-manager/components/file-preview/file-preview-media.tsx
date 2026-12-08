'use client';

import { HeadphonesIcon } from 'lucide-react';

export interface PreviewFile {
  id: string | number;
  name: string;
  type: string;
  url: string;
  size?: number;
}

export function ImagePreview({ file }: { file: PreviewFile }) {
  return (
    <div className="flex items-center justify-center max-w-full max-h-[75vh] overflow-auto rounded-md bg-muted/30 p-2 border">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={file.url} alt={file.name} className="max-h-[65vh] object-contain rounded-md shadow-xs" />
    </div>
  );
}

export function VideoPreview({ file }: { file: PreviewFile }) {
  return (
    <div className="flex items-center justify-center rounded-md bg-black overflow-hidden border">
      <video src={file.url} controls className="max-w-full max-h-[75vh] rounded-md" preload="metadata" />
    </div>
  );
}

export function AudioPreview({ file }: { file: PreviewFile }) {
  return (
    <div className="flex flex-col items-center gap-6 py-10 px-4 min-h-[200px] bg-muted/30 rounded-md border">
      <HeadphonesIcon className="size-16 text-muted-foreground" />
      <audio src={file.url} controls className="w-full max-w-sm" preload="metadata" />
    </div>
  );
}

export function PdfPreview({ file }: { file: PreviewFile }) {
  return (
    <div className="rounded-md overflow-hidden border" style={{ height: '65vh' }}>
      <iframe src={`${file.url}#toolbar=1&navpanes=0`} title={file.name} className="w-full h-full border-0" />
    </div>
  );
}

