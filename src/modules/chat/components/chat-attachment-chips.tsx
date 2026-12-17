/* eslint-disable @next/next/no-img-element */
"use client";

import { AudioLinesIcon, FileTextIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { formatFileSize } from "./chat-time-helper";
import type { PendingFile } from "../utils/pending-files";

interface Props {
  files: PendingFile[];
  onRemove: (ids: string[]) => void;
  disabled?: boolean;
}

export function ChatAttachmentChips({ files, onRemove, disabled }: Props) {
  const { t } = useTranslation();
  if (files.length === 0) return null;

  return (
    <ul className="flex max-h-44 flex-wrap gap-2 overflow-y-auto px-2 pt-2">
      {files.map(({ id, file, preview_url }) => {
        const Icon = file.type.startsWith("audio/") ? AudioLinesIcon : FileTextIcon;
        return (
          <li key={id} className="flex w-60 max-w-full items-center gap-2.5 rounded-xl bg-muted p-1.5">
            {preview_url ? (
              <img src={preview_url} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
            ) : (
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-background text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium text-foreground" title={file.name}>
                {file.name}
              </span>
              <span className="text-xs text-muted-foreground">{formatFileSize(file.size)}</span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled}
              onClick={() => onRemove([id])}
              aria-label={t("chat.input.remove_file", { fileName: file.name })}
              className="shrink-0 text-muted-foreground hover:text-foreground"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
