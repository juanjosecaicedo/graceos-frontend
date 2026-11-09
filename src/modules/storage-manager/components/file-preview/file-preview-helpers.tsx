'use client';

import {
  FileArchiveIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  HeadphonesIcon,
  ImageIcon,
  VideoIcon,
  FileIcon,
} from 'lucide-react';
import { useTranslation } from '@/context/i18n-context';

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

export function useFileTypeLabel(type: string): string {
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

