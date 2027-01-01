"use client";

import { useState, useRef, useEffect, type ChangeEvent, type KeyboardEvent } from "react";
import type { EmojiPickerSelection } from "@/components/reui/emoji-picker";
import type { PendingFile } from "../utils/pending-files";
import { useMentionPicker } from "./useMentionPicker";
import type { ChatMessage, MentionablePerson, SendMessagePayload } from "../types";

const MAX_HEIGHT = 160;

interface Options {
  pendingFiles: PendingFile[];
  removeFiles: (ids: string[]) => void;
  replyTo: ChatMessage | null;
  onCancelReply: () => void;
  onSendMessage: (payload: SendMessagePayload) => Promise<unknown>;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
  /** Quienes se pueden mencionar con @ (grupos); vacío en chats de dos. */
  people?: MentionablePerson[];
}

export function useChatInput({
  pendingFiles, removeFiles, replyTo, onCancelReply, onSendMessage, onTyping, disabled, people = [],
}: Options) {
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mentions = useMentionPicker({ text, setText, textareaRef, people });

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, [text]);

  useEffect(() => { if (replyTo) textareaRef.current?.focus(); }, [replyTo]);

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    onTyping(true);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => onTyping(false), 2000);
  };

  const handleEmojiSelect = (sel: EmojiPickerSelection) => {
    const emoji = sel.value || sel.emoji?.emoji || "";
    const el = textareaRef.current;
    if (!emoji || !el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    setText(text.substring(0, s) + emoji + text.substring(e));
    setTimeout(() => { el.focus(); el.setSelectionRange(s + emoji.length, s + emoji.length); }, 0);
  };

  const canSubmit = (text.trim().length > 0 || pendingFiles.length > 0) && !isSending && !disabled;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const body = text.trim();
    // El campo se vacía de inmediato para seguir escribiendo mientras se envía.
    setText("");
    setIsSending(true);
    onTyping(false);
    textareaRef.current?.focus();
    try {
      await onSendMessage({
        body: body || undefined,
        attachments: pendingFiles.length ? pendingFiles.map((item) => item.file) : undefined,
        reply_to_id: replyTo?.id,
        mentions: body ? mentions.mentionsFor(body) : undefined,
      });
      mentions.setMentions([]);
      removeFiles(pendingFiles.map((item) => item.id));
      onCancelReply();
    } catch {
      // useSendChatMessage ya muestra el error: aquí solo se devuelve el texto.
      setText((current) => (current ? `${body}\n${current}` : body));
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (mentions.handleKeyDown(e)) return;
    if (e.key === "Escape" && replyTo) {
      e.stopPropagation();
      onCancelReply();
    } else if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return {
    text, setText, isSending, canSubmit, textareaRef, mentions,
    handleTextChange, handleEmojiSelect, handleKeyDown, handleSubmit,
  };
}
