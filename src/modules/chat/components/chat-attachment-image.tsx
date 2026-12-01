/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { DownloadIcon, ExternalLinkIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ChatAttachment } from "../types";

export function ChatAttachmentImage({ attachment }: { attachment: ChatAttachment }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-lg my-1 max-w-[280px] sm:max-w-[340px]">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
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

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl p-2 bg-background/95 backdrop-blur-md">
          <DialogTitle className="sr-only">{attachment.file_name}</DialogTitle>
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
              <DownloadIcon className="size-3.5" /> {t("chat.attachments.download")}
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
