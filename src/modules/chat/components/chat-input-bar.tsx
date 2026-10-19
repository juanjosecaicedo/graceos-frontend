"use client";

import { useState, useRef, useEffect, type ChangeEvent, type KeyboardEvent } from "react";
import {
  SendHorizontalIcon,
  PaperclipIcon,
  SmileIcon,
  XIcon,
  FileIcon,
  ImageIcon,
  AudioLinesIcon,
  Loader2Icon,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import {
  EmojiPicker,
  EmojiPickerTrigger,
  EmojiPickerContent,
  type EmojiPickerSelection,
} from "@/components/reui/emoji-picker";
import { formatFileSize } from "./chat-time-helper";

interface ChatInputBarProps {
  onSendMessage: (payload: { body?: string; attachments?: File[] }) => Promise<unknown>;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

export function ChatInputBar({ onSendMessage, onTyping, disabled }: ChatInputBarProps) {
  const { t, locale } = useTranslation();
  const [text, setText] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, 120);
    el.style.height = `${Math.max(nextHeight, 22)}px`;
  }, [text]);

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);

    // Whisper typing state
    onTyping(true);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      onTyping(false);
    }, 2000);
  };

  const handleEmojiSelect = (selection: EmojiPickerSelection) => {
    const emoji = selection.value || selection.emoji?.emoji || "";
    if (!emoji) return;

    const el = textareaRef.current;
    if (!el) {
      setText((prev) => prev + emoji);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const newText = text.substring(0, start) + emoji + text.substring(end);
    setText(newText);

    // Reposition cursor
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 0);
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const disallowedVideoExtensions = [
      "mp4",
      "avi",
      "mov",
      "wmv",
      "mkv",
      "flv",
      "webm",
      "3gp",
      "m4v",
      "ogv",
    ];
    const maxFileSize = 4 * 1024 * 1024; // 4 MB

    const validNewFiles: File[] = [];

    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      const mime = file.type.toLowerCase();

      // Check Video Restriction
      if (mime.startsWith("video/") || disallowedVideoExtensions.includes(ext)) {
        toast.error(t("chat.input.video_not_allowed"), {
          description: t("chat.input.video_not_allowed_desc", { fileName: file.name }),
        });
        continue;
      }

      // Check Size Restriction (4MB max)
      if (file.size > maxFileSize) {
        toast.error(t("chat.input.file_too_large"), {
          description: t("chat.input.file_too_large_desc", { fileName: file.name }),
        });
        continue;
      }

      validNewFiles.push(file);
    }

    if (pendingFiles.length + validNewFiles.length > 5) {
      toast.warning(t("chat.input.attachment_limit"), {
        description: t("chat.input.attachment_limit_desc"),
      });
      setPendingFiles((prev) => [...prev, ...validNewFiles.slice(0, 5 - prev.length)]);
    } else {
      setPendingFiles((prev) => [...prev, ...validNewFiles]);
    }

    // Reset input value so same file can be re-selected if deleted
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed && pendingFiles.length === 0) return;
    if (isSending || disabled) return;

    try {
      setIsSending(true);
      onTyping(false);

      await onSendMessage({
        body: trimmed || undefined,
        attachments: pendingFiles.length > 0 ? pendingFiles : undefined,
      });

      setText("");
      setPendingFiles([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = "22px";
        textareaRef.current.focus();
      }
    } catch {
      // Handled in mutation
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-border/60 bg-background/95 backdrop-blur-md p-3">
      {/* Pending Attachments Tray */}
      {pendingFiles.length > 0 ? (
        <div className="mb-2 flex flex-wrap gap-2">
          {pendingFiles.map((file, idx) => {
            const isImg = file.type.startsWith("image/");
            const isAud = file.type.startsWith("audio/");
            const Icon = isImg ? ImageIcon : isAud ? AudioLinesIcon : FileIcon;

            return (
              <div
                key={`${file.name}-${idx}`}
                className="group relative flex items-center gap-2 rounded-lg border border-border/80 bg-muted/70 px-2.5 py-1.5 text-xs shadow-xs"
              >
                <Icon className="size-4 text-primary shrink-0" />
                <span className="max-w-[140px] truncate font-medium">{file.name}</span>
                <span className="text-[10px] text-muted-foreground">
                  ({formatFileSize(file.size)})
                </span>
                <button
                  type="button"
                  onClick={() => removePendingFile(idx)}
                  className="ml-1 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-destructive/20 hover:text-destructive"
                  aria-label={t("chat.input.remove_attachment")}
                >
                  <XIcon className="size-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Unified Input Capsule */}
      <div className="flex items-end gap-1.5 rounded-2xl border border-input bg-muted/30 p-1.5 focus-within:border-primary focus-within:bg-background focus-within:ring-1 focus-within:ring-primary transition-all min-h-[44px]">
        {/* Attachment Button */}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isSending || pendingFiles.length >= 5}
          className="size-8 rounded-full text-muted-foreground hover:text-foreground shrink-0 mb-0.5"
          title={t("chat.input.attach_file")}
        >
          <PaperclipIcon className="size-4.5" />
        </Button>

        {/* Textarea Container */}
        <div className="flex-1 min-w-0 flex items-center py-1">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={t("chat.input.placeholder")}
            rows={1}
            disabled={disabled || isSending}
            className="w-full resize-none border-0 bg-transparent p-0 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 leading-relaxed max-h-[120px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ height: "22px" }}
          />
        </div>

        {/* Emoji Picker Popover */}
        <div className="shrink-0 flex items-center mb-0.5">
          <EmojiPicker onEmojiSelect={handleEmojiSelect} locale={locale.startsWith("en") ? "en" : "es"}>
            <EmojiPickerTrigger
              variant="ghost"
              size="icon-sm"
              className="size-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
              title={t("chat.input.add_emoji")}
            >
              <SmileIcon className="size-4.5" />
            </EmojiPickerTrigger>
            <EmojiPickerContent align="end" />
          </EmojiPicker>
        </div>

        {/* Send Button */}
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={disabled || isSending || (!text.trim() && pendingFiles.length === 0)}
          size="icon-sm"
          className="size-8 rounded-full shrink-0 shadow-xs mb-0.5 transition-transform active:scale-95 bg-primary text-primary-foreground hover:bg-primary/90"
          title={t("chat.input.send_message")}
        >
          {isSending ? (
            <Loader2Icon className="size-3.5 animate-spin" />
          ) : (
            <SendHorizontalIcon className="size-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
