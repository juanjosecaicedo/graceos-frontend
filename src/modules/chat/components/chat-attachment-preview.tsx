"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslation } from "@/context/i18n-context";
import {
  FileTextIcon,
  FileSpreadsheetIcon,
  FileIcon,
  DownloadIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { formatFileSize } from "./chat-time-helper";
import type { ChatAttachment } from "../types";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface ChatAttachmentItemProps {
  attachment: ChatAttachment;
  isMine?: boolean;
}

export function ChatAttachmentItem({
  attachment,
  isMine,
}: ChatAttachmentItemProps) {
  const { t } = useTranslation();
  const [isImageOpen, setIsImageOpen] = useState(false);

  // 1. Image Attachment
  if (attachment.file_type === "image") {
    return (
      <div className="relative overflow-hidden rounded-lg my-1 max-w-[280px] sm:max-w-[340px]">
        <button
          type="button"
          onClick={() => setIsImageOpen(true)}
          className="group relative block overflow-hidden rounded-lg border border-border/40 focus:outline-hidden"
        >
          <img
            src={attachment.url}
            alt={attachment.file_name}
            className="max-h-60 w-auto object-cover rounded-lg transition-transform duration-200 group-hover:scale-102"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15 flex items-center justify-center opacity-0 group-hover:opacity-100">
            <ExternalLinkIcon className="size-5 text-white drop-shadow-md" />
          </div>
        </button>

        {/* Image Lightbox Modal */}
        <Dialog open={isImageOpen} onOpenChange={setIsImageOpen}>
          <DialogContent className="max-w-4xl p-2 bg-background/95 backdrop-blur-md">
            <DialogTitle className="sr-only">
              {attachment.file_name}
            </DialogTitle>
            <div className="relative flex items-center justify-center min-h-[300px]">
              <img
                src={attachment.url}
                alt={attachment.file_name}
                className="max-h-[80vh] w-auto max-w-full rounded-md object-contain"
              />
            </div>
            <div className="flex items-center justify-between px-3 py-1 text-xs text-muted-foreground">
              <span className="truncate">{attachment.file_name}</span>
              <a
                href={attachment.url}
                download={attachment.file_name}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                <DownloadIcon className="size-3.5" />{" "}
                {t("chat.attachments.download")}
              </a>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // 2. Audio Attachment
  if (attachment.file_type === "audio") {
    return (
      <div className="my-1.5 min-w-[240px] max-w-sm rounded-lg bg-background/70 p-2 border border-border/50">
        <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
          <span className="truncate font-medium">{attachment.file_name}</span>
          <span>{formatFileSize(attachment.file_size)}</span>
        </div>
        <audio
          controls
          src={attachment.url}
          className="w-full h-8"
          preload="metadata"
        />
      </div>
    );
  }

  // 3. Document Attachment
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
        <p className="truncate text-xs font-medium leading-tight group-hover:underline">
          {attachment.file_name}
        </p>
        <p className="text-[11px] opacity-75">
          {formatFileSize(attachment.file_size)}
        </p>
      </div>
      <div className="shrink-0 p-1 text-muted-foreground group-hover:text-foreground">
        <DownloadIcon className="size-4" />
      </div>
    </a>
  );
}

export function ChatAttachmentList({
  attachments,
  isMine,
}: {
  attachments: ChatAttachment[];
  isMine?: boolean;
}) {
  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="flex flex-col gap-1">
      {attachments.map((att) => (
        <ChatAttachmentItem key={att.id} attachment={att} isMine={isMine} />
      ))}
    </div>
  );
}
