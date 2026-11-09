"use client";

import { FileTextIcon, FileSpreadsheetIcon, FileIcon, DownloadIcon } from "lucide-react";
import { formatFileSize } from "./chat-time-helper";
import type { ChatAttachment } from "../types";

export function ChatAttachmentDoc({ attachment, isMine }: { attachment: ChatAttachment; isMine?: boolean }) {
  if (attachment.file_type === "audio") {
    return (
      <div className="my-1.5 min-w-[240px] max-w-sm rounded-lg bg-background/70 p-2 border border-border/50">
        <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
          <span className="truncate font-medium">{attachment.file_name}</span>
          <span>{formatFileSize(attachment.file_size)}</span>
        </div>
        <audio controls src={attachment.url} className="w-full h-8" preload="metadata" />
      </div>
    );
  }

  const isPdf = attachment.mime_type.includes("pdf");
  const isSheet =
    attachment.mime_type.includes("excel") ||
    attachment.mime_type.includes("spreadsheet") ||
    attachment.file_name.endsWith(".xlsx") ||
    attachment.file_name.endsWith(".xls") ||
    attachment.file_name.endsWith(".csv");

  const Icon = isPdf ? FileTextIcon : isSheet ? FileSpreadsheetIcon : FileIcon;

  return (
    <a
      href={attachment.url}
      download={attachment.file_name}
      target="_blank"
      rel="noopener noreferrer"
      className={`group my-1 flex items-center gap-3 rounded-xl border p-2.5 transition-all max-w-sm ${
        isMine
          ? "border-primary-foreground/20 bg-primary-foreground/10 hover:bg-primary-foreground/20 text-primary-foreground"
          : "border-border bg-card/60 hover:bg-muted/70 text-card-foreground"
      }`}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-background/80 text-primary shadow-xs">
        <Icon className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium leading-tight group-hover:underline">{attachment.file_name}</p>
        <p className="text-[11px] opacity-75">{formatFileSize(attachment.file_size)}</p>
      </div>
      <div className="shrink-0 p-1 text-muted-foreground group-hover:text-foreground">
        <DownloadIcon className="size-4" />
      </div>
    </a>
  );
}

