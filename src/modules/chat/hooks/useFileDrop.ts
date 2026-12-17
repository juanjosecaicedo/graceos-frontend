"use client";

import { useState, type ClipboardEvent, type DragEvent } from "react";
import { useTranslation } from "@/context/i18n-context";
import { getClipboardFiles } from "../utils/pending-files";

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes("Files");

/** Recibe archivos pegados o arrastrados sobre la conversación. */
export function useFileDrop(onFiles: (files: File[]) => void) {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);

  return {
    isDragging,
    dropHandlers: {
      onPaste: (e: ClipboardEvent) => {
        const files = getClipboardFiles(e.clipboardData, t("chat.input.pasted_image_name"));
        if (!files.length) return;
        e.preventDefault();
        onFiles(files);
      },
      onDragOver: (e: DragEvent) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setIsDragging(true);
      },
      onDragLeave: (e: DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragging(false);
      },
      onDrop: (e: DragEvent) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        setIsDragging(false);
        onFiles(Array.from(e.dataTransfer.files));
      },
    },
  };
}
