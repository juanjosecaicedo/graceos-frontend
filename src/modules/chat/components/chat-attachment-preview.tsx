"use client";

import { ChatAttachmentImage } from "./chat-attachment-image";
import { ChatAttachmentDoc } from "./chat-attachment-doc";
import type { ChatAttachment } from "../types";

interface ChatAttachmentItemProps {
  attachment: ChatAttachment;
}

export function ChatAttachmentItem({ attachment }: ChatAttachmentItemProps) {
  if (attachment.file_type === "image") {
    return <ChatAttachmentImage attachment={attachment} />;
  }

  return <ChatAttachmentDoc attachment={attachment} />;
}

export function ChatAttachmentList({ attachments }: { attachments: ChatAttachment[] }) {
  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="flex flex-col gap-1">
      {attachments.map((att) => (
        <ChatAttachmentItem key={att.id} attachment={att} />
      ))}
    </div>
  );
}
