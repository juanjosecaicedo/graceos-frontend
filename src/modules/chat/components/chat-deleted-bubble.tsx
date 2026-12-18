import { BanIcon } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { ChatMessageMeta } from "./chat-message-meta";
import type { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  isMine: boolean;
}

/** Lo que queda de un mensaje eliminado para todos. */
export function ChatDeletedBubble({ message, isMine }: Props) {
  const { t } = useTranslation();

  return (
    <div className={cn(
      "flex min-w-0 max-w-[80%] flex-wrap items-end justify-end gap-x-2.5 rounded-[18px] border border-dashed px-3 py-2 @2xl:max-w-[68%]",
    )}>
      <p className="mr-auto flex items-center gap-1.5 text-sm text-muted-foreground italic">
        <BanIcon className="size-3.5 shrink-0" aria-hidden="true" />
        {t(isMine ? "chat.delete.notice_mine" : "chat.delete.notice_other")}
      </p>
      <ChatMessageMeta message={{ ...message, is_read: false }} isMine={false} />
    </div>
  );
}
