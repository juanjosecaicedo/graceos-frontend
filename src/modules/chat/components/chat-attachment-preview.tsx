"use client";

import { ChatAttachmentImage } from "./chat-attachment-image";
import { ChatAttachmentDoc } from "./chat-attachment-doc";
import type { ChatAttachment } from "../types";

interface ChatAttachmentItemProps {
  attachment: ChatAttachment;
  isMine?: boolean;
}

export function ChatAttachmentItem({ attachment, isMine }: ChatAttachmentItemProps) {
  if (attachment.file_type === "image") {
    return <ChatAttachmentImage attachment={attachment} />;
  }

  return <ChatAttachmentDoc attachment={attachment} isMine={isMine} />;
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
