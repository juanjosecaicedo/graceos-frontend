"use client";

import { useState } from "react";
import { EllipsisVerticalIcon, PencilIcon, ReplyIcon, Trash2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChatDeleteDialog } from "./chat-delete-dialog";
import { ChatPinMenuItem } from "./chat-pin-menu-item";
import { useStartChatEdit } from "./chat-edit-context";
import { ChatReactButton } from "./chat-react-button";
import { canEditNow } from "../utils/edited-messages";
import { getMessageExcerpt } from "../utils/message-quote";
import type { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  conversationId: number;
  onReply: (message: ChatMessage) => void;
}

const ACTION = "-my-1 size-9 shrink-0 rounded-full text-muted-foreground opacity-0 transition-opacity group-hover/row:opacity-100 hover:text-primary focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:size-11 pointer-coarse:opacity-100";

/** Reaccionar, responder y el menú del mensaje; visibles al pasar el mouse, siempre en pantallas táctiles. */
export function ChatMessageActions({ message, conversationId, onReply }: Props) {
  const { t } = useTranslation();
  const [isDeleting, setIsDeleting] = useState(false);
  const startEdit = useStartChatEdit();
  const excerpt = message.is_deleted ? t("chat.delete.notice_other") : getMessageExcerpt(message, t);

  return (
    <div className="flex shrink-0 items-center">
      {message.is_deleted ? null : (
        <ChatReactButton message={message} conversationId={conversationId} className={ACTION} />
      )}
      {message.is_deleted ? null : (
        <Button
          type="button" variant="ghost" size="icon"
          onClick={() => onReply(message)}
          title={t("chat.reply.action")}
          aria-label={t("chat.reply.action_for", { text: excerpt })}
          className={ACTION}
        >
          <ReplyIcon className="size-4.5" aria-hidden="true" />
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button" variant="ghost" size="icon"
            title={t("chat.delete.more")}
            aria-label={t("chat.delete.more_for", { text: excerpt })}
            className={ACTION}
          >
            <EllipsisVerticalIcon className="size-4.5" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {message.is_deleted ? null : (
            <DropdownMenuItem onSelect={() => onReply(message)}>
              <ReplyIcon aria-hidden="true" /> {t("chat.reply.action")}
            </DropdownMenuItem>
          )}
          {startEdit && canEditNow(message) ? (
            <DropdownMenuItem onSelect={() => startEdit(message)}>
              <PencilIcon aria-hidden="true" /> {t("chat.edit.action")}
            </DropdownMenuItem>
          ) : null}
          <ChatPinMenuItem message={message} />
          <DropdownMenuItem variant="destructive" onSelect={() => setIsDeleting(true)}>
            <Trash2Icon aria-hidden="true" /> {t("chat.delete.action")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ChatDeleteDialog
        message={message}
        conversationId={conversationId}
        open={isDeleting}
        onOpenChange={setIsDeleting}
      />
    </div>
  );
}
