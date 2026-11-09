"use client";

import type { FileMetadata } from "@/hooks/use-file-upload";
import {
  FileArchiveIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  HeadphonesIcon,
  ImageIcon,
  VideoIcon,
} from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

export function getFileCategoryIcon(file: File | FileMetadata) {
  const type = file.type;
  if (type?.startsWith("image/")) return <ImageIcon className="size-4 text-blue-500" />;
  if (type?.startsWith("video/")) return <VideoIcon className="size-4 text-purple-500" />;
  if (type?.startsWith("audio/")) return <HeadphonesIcon className="size-4 text-amber-500" />;
  if (type?.includes("pdf")) return <FileTextIcon className="size-4 text-red-500" />;
  if (type?.includes("word") || type?.includes("doc")) return <FileTextIcon className="size-4 text-blue-600" />;
  if (type?.includes("excel") || type?.includes("sheet")) return <FileSpreadsheetIcon className="size-4 text-emerald-600" />;
  if (type?.includes("zip") || type?.includes("rar")) return <FileArchiveIcon className="size-4 text-amber-600" />;
  return <FileTextIcon className="size-4 text-muted-foreground" />;
}

export function useFileCategoryLabel(file: File | FileMetadata) {
  const { t } = useTranslation();
  const type = file.type;
  if (type?.startsWith("image/")) return t("storage_manager.types.image");
  if (type?.startsWith("video/")) return t("storage_manager.types.video");
  if (type?.startsWith("audio/")) return t("storage_manager.types.audio");
  if (type?.includes("pdf")) return t("storage_manager.types.pdf");
  if (type?.includes("word") || type?.includes("doc")) return t("storage_manager.types.word");
  if (type?.includes("excel") || type?.includes("sheet")) return t("storage_manager.types.excel");
  if (type?.includes("zip") || type?.includes("rar")) return t("storage_manager.types.archive");
  if (type?.includes("json")) return t("storage_manager.types.json");
  if (type?.includes("text")) return t("storage_manager.types.text");
  return t("storage_manager.types.file");
}

