"use client";

import { useEffect } from "react";
import { useTranslation } from "@/context/i18n-context";
import { ChatAttachButton } from "./chat-attach-button";
import { ChatAttachmentChips } from "./chat-attachment-chips";
import { ChatEditBar } from "./chat-edit-bar";
import { ChatInputEmoji } from "./chat-input-emoji";
import { ChatInputStickers } from "./chat-input-stickers";
import { ChatInputTextarea } from "./chat-input-textarea";
import { ChatMentionList } from "./chat-mention-list";
import { ChatReplyBar } from "./chat-reply-bar";
import { ChatSendButton } from "./chat-send-button";
import { useChatInput } from "../hooks/useChatInput";
import { useMentionable } from "../hooks/useMentionable";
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
  onSaveEdit?: (message: ChatMessage, body: string, mentions?: SendMessagePayload["mentions"]) => Promise<unknown>;
  /** Grupos y canales: al escribir @ se abre la lista de personas. */
  conversationId?: number;
  canMention?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInputBar({
  currentUserId, pendingFiles, onAddFiles, onRemoveFiles, replyTo, onCancelReply,
  onSendMessage, onTyping, editing, onCancelEdit, onSaveEdit, conversationId, canMention, disabled, placeholder,
}: ChatInputBarProps) {
  const { t } = useTranslation();
  // En edición, el mensaje ocupa el lugar de la respuesta: Esc y enviar actúan sobre él.
  const mode = editing && onSaveEdit && onCancelEdit
    ? { replyTo: editing, onCancelReply: onCancelEdit, onSendMessage: (p: SendMessagePayload) => onSaveEdit(editing, p.body ?? "", p.mentions) }
    : { replyTo, onCancelReply, onSendMessage };
  const people = useMentionable(conversationId ?? null, !!canMention).data ?? [];
  const {
    text, setText, isSending, canSubmit, textareaRef, mentions, handleTextChange, handleEmojiSelect, handleKeyDown, handleSubmit,
  } = useChatInput({ pendingFiles: editing ? [] : pendingFiles, removeFiles: onRemoveFiles, ...mode, onTyping, disabled, people });
  const { setMentions } = mentions;
  useEffect(() => { setText(editing?.body ?? ""); setMentions(editing?.mentions ?? []); }, [editing, setText, setMentions]);
  const isBlocked = disabled || isSending;

  return (
    <div className="@container shrink-0 px-3 pt-2 pb-3">
      <div className="relative mx-auto max-w-4xl">
        {mentions.open ? <ChatMentionList people={mentions.matches} active={mentions.active} onHover={mentions.setActive} onPick={mentions.pick} /> : null}
        <div className="rounded-[18px] border border-input bg-background transition-shadow focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
          {editing && onCancelEdit ? <ChatEditBar message={editing} onCancel={onCancelEdit} /> : replyTo ? (
            <ChatReplyBar message={replyTo} currentUserId={currentUserId} onCancel={onCancelReply} />
          ) : null}
          <ChatAttachmentChips files={editing ? [] : pendingFiles} onRemove={onRemoveFiles} disabled={isSending} />

          <div className="flex items-end gap-0.5 p-1">
            <ChatAttachButton onFiles={onAddFiles} disabled={isBlocked || !!editing || pendingFiles.length >= MAX_FILES} />
            <ChatInputTextarea
              textareaRef={textareaRef}
              value={text}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              onSelect={mentions.syncCaret}
              mentionOpen={mentions.open}
              mentionActive={mentions.active}
              placeholder={pendingFiles.length ? t("chat.input.caption_placeholder") : (placeholder ?? t("chat.input.placeholder"))}
              aria-label={t("chat.input.label")}
              disabled={disabled}
            />
            <ChatInputEmoji onSelect={handleEmojiSelect} disabled={disabled} />
            <ChatInputStickers disabled={isBlocked || !!editing} onSelect={(sticker) => {
              mode.onSendMessage({ sticker_id: sticker.id, reply_to_id: replyTo?.id }).then(onCancelReply, () => undefined);
            }} />
            <ChatSendButton onClick={handleSubmit} disabled={!canSubmit} isSending={isSending} editing={!!editing} />
          </div>
        </div>
        <p className="mt-1.5 hidden text-center text-xs text-muted-foreground @xl:block pointer-coarse:hidden">
          {t("chat.input.hint")}
        </p>
      </div>
    </div>
  );
}
