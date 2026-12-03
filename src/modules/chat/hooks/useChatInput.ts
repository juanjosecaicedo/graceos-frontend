"use client";

import { useState, useRef, useEffect, type ChangeEvent, type KeyboardEvent } from "react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import type { EmojiPickerSelection } from "@/components/reui/emoji-picker";

const DISALLOWED_VIDEO = ["mp4", "avi", "mov", "wmv", "mkv", "flv", "webm", "3gp", "m4v", "ogv"];
const MAX_FILE_SIZE = 4 * 1024 * 1024;

interface Options {
  onSendMessage: (payload: { body?: string; attachments?: File[] }) => Promise<unknown>;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

export function useChatInput({ onSendMessage, onTyping, disabled }: Options) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.max(Math.min(el.scrollHeight, 120), 22)}px`;
    }
  }, [text]);

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    onTyping(true);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => onTyping(false), 2000);
  };

  const handleEmojiSelect = (sel: EmojiPickerSelection) => {
    const emoji = sel.value || sel.emoji?.emoji || "";
    if (!emoji) return;
    const el = textareaRef.current;
    if (!el) { setText((p) => p + emoji); return; }
    const { selectionStart: s, selectionEnd: e } = el;
    setText(text.substring(0, s) + emoji + text.substring(e));
    setTimeout(() => { el.focus(); el.setSelectionRange(s + emoji.length, s + emoji.length); }, 0);
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const valid: File[] = [];
    for (const f of files) {
      const ext = f.name.split(".").pop()?.toLowerCase() || "";
      if (f.type.startsWith("video/") || DISALLOWED_VIDEO.includes(ext)) {
        toast.error(t("chat.input.video_not_allowed"), { description: t("chat.input.video_not_allowed_desc", { fileName: f.name }) });
      } else if (f.size > MAX_FILE_SIZE) {
        toast.error(t("chat.input.file_too_large"), { description: t("chat.input.file_too_large_desc", { fileName: f.name }) });
      } else {
        valid.push(f);
      }
    }
    if (pendingFiles.length + valid.length > 5) {
      toast.warning(t("chat.input.attachment_limit"), { description: t("chat.input.attachment_limit_desc") });
      setPendingFiles((p) => [...p, ...valid.slice(0, 5 - p.length)]);
    } else {
      setPendingFiles((p) => [...p, ...valid]);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if ((!trimmed && !pendingFiles.length) || isSending || disabled) return;
    try {
      setIsSending(true);
      onTyping(false);
      await onSendMessage({ body: trimmed || undefined, attachments: pendingFiles.length ? pendingFiles : undefined });
      setText("");
      setPendingFiles([]);
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    } finally {
      setIsSending(false);
    }
  };

  return {
    text, pendingFiles, isSending, textareaRef, fileInputRef,
    removePendingFile: (idx: number) => setPendingFiles((p) => p.filter((_, i) => i !== idx)),
    handleTextChange, handleEmojiSelect, handleFileSelect,
    handleKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
    },
    handleSubmit,
  };
}
