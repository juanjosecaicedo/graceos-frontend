"use client";

import { useEffect } from "react";
import { ArrowUpIcon, CheckIcon, Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { ChatAttachButton } from "./chat-attach-button";
import { ChatAttachmentChips } from "./chat-attachment-chips";
import { ChatEditBar } from "./chat-edit-bar";
import { ChatInputEmoji } from "./chat-input-emoji";
import { ChatInputStickers } from "./chat-input-stickers";
import { ChatReplyBar } from "./chat-reply-bar";
import { useChatInput } from "../hooks/useChatInput";
import { MAX_FILES, type PendingFile } from "../utils/pending-files";
import type { ChatMessage, SendMessagePayload } from "../types";

interface ChatInputBarProps {
  currentUserId: number;
  pendingFiles: PendingFile[];
  onAddFiles: (files: File[]) => void;
  onRemoveFiles: (ids: string[]) => void;
  replyTo: ChatMessage | null;
  onCancelReply: () => void;
  onSendMessage: (payload: SendMessagePayload) => Promise<unknown>;
  onTyping: (isTyping: boolean) => void;
  /** Mensaje en edición: el campo trae su texto y enviar lo guarda. */
  editing?: ChatMessage | null;
  onCancelEdit?: () => void;
  onSaveEdit?: (message: ChatMessage, body: string) => Promise<unknown>;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInputBar({
  currentUserId, pendingFiles, onAddFiles, onRemoveFiles, replyTo, onCancelReply,
  onSendMessage, onTyping, editing, onCancelEdit, onSaveEdit, disabled, placeholder,
}: ChatInputBarProps) {
  const { t } = useTranslation();
  // En edición, el mensaje ocupa el lugar de la respuesta: Esc y enviar actúan sobre él.
  const mode = editing && onSaveEdit && onCancelEdit
    ? { replyTo: editing, onCancelReply: onCancelEdit, onSendMessage: (p: SendMessagePayload) => onSaveEdit(editing, p.body ?? "") }
    : { replyTo, onCancelReply, onSendMessage };
  const {
    text, setText, isSending, canSubmit, textareaRef, handleTextChange, handleEmojiSelect, handleKeyDown, handleSubmit,
  } = useChatInput({ pendingFiles: editing ? [] : pendingFiles, removeFiles: onRemoveFiles, ...mode, onTyping, disabled });
  useEffect(() => setText(editing?.body ?? ""), [editing, setText]);
  const isBlocked = disabled || isSending;

  return (
    <div className="@container shrink-0 px-3 pt-2 pb-3">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-[18px] border border-input bg-background transition-shadow focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
          {editing && onCancelEdit ? <ChatEditBar message={editing} onCancel={onCancelEdit} /> : replyTo ? (
            <ChatReplyBar message={replyTo} currentUserId={currentUserId} onCancel={onCancelReply} />
          ) : null}
          <ChatAttachmentChips files={editing ? [] : pendingFiles} onRemove={onRemoveFiles} disabled={isSending} />

          <div className="flex items-end gap-0.5 p-1">
            <ChatAttachButton onFiles={onAddFiles} disabled={isBlocked || !!editing || pendingFiles.length >= MAX_FILES} />
            <textarea
              ref={textareaRef}
              value={text}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              placeholder={pendingFiles.length ? t("chat.input.caption_placeholder") : (placeholder ?? t("chat.input.placeholder"))}
              aria-label={t("chat.input.label")}
              disabled={disabled}
              rows={1}
              className="max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-1.5 py-2.5 text-base leading-6 outline-hidden placeholder:text-muted-foreground md:text-[15px]"
            />
            <ChatInputEmoji onSelect={handleEmojiSelect} disabled={disabled} />
            <ChatInputStickers disabled={isBlocked || !!editing} onSelect={(sticker) => {
              mode.onSendMessage({ sticker_id: sticker.id, reply_to_id: replyTo?.id }).then(onCancelReply, () => undefined);
            }} />
            <Button
              type="button"
              size="icon"
              onClick={handleSubmit}
              disabled={!canSubmit}
              title={t(editing ? "chat.edit.save" : "chat.input.send_tooltip")}
              aria-label={t(editing ? "chat.edit.save" : "chat.input.send_tooltip")}
              className="size-11 shrink-0 rounded-[13px]"
            >
              {isSending ? <Loader2Icon className="size-5 animate-spin" /> : editing ? <CheckIcon className="size-5" /> : <ArrowUpIcon className="size-5" />}
            </Button>
          </div>
        </div>
        <p className="mt-1.5 hidden text-center text-xs text-muted-foreground @xl:block pointer-coarse:hidden">
          {t("chat.input.hint")}
        </p>
      </div>
    </div>
  );
}
