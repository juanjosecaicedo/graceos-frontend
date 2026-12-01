"use client";

import { XIcon, FileIcon, ImageIcon, AudioLinesIcon } from "lucide-react";
import { formatFileSize } from "./chat-time-helper";

interface Props {
  files: File[];
  onRemove: (index: number) => void;
  disabled?: boolean;
}

export function ChatAttachmentChips({ files, onRemove, disabled }: Props) {
  if (files.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 px-3 pt-2 pb-1 border-b border-border/40 bg-muted/20">
      {files.map((file, idx) => {
        const isImg = file.type.startsWith("image/");
        const isAud = file.type.startsWith("audio/");
        const Icon = isImg ? ImageIcon : isAud ? AudioLinesIcon : FileIcon;

        return (
          <div
            key={`${file.name}-${idx}`}
            className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-background/80 px-2.5 py-1 text-xs shadow-2xs group"
          >
            <Icon className="size-3.5 text-primary shrink-0" />
            <span className="max-w-[120px] truncate font-medium text-foreground">{file.name}</span>
            <span className="text-[10px] text-muted-foreground">({formatFileSize(file.size)})</span>
            <button
              type="button"
              onClick={() => onRemove(idx)}
              disabled={disabled}
              className="ml-1 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <XIcon className="size-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

