'use client';

import { PreviewFile, ImagePreview, VideoPreview, AudioPreview, PdfPreview } from './file-preview-media';
import { TextPreview, OfficePreview, FallbackPreview } from './file-preview-documents';
import { getCategory } from './file-preview-helpers';

export function PreviewContent({ file }: { file: PreviewFile }) {
  const cat = getCategory(file.type);
  if (cat === 'image') return <ImagePreview file={file} />;
  if (cat === 'video') return <VideoPreview file={file} />;
  if (cat === 'audio') return <AudioPreview file={file} />;
  if (cat === 'pdf') return <PdfPreview file={file} />;
  if (cat === 'text') return <TextPreview file={file} />;
  if (cat === 'office') return <OfficePreview file={file} />;
  return <FallbackPreview file={file} />;
}

