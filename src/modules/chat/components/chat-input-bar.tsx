"use client";

import { SendHorizontalIcon, PaperclipIcon, Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { ChatAttachmentChips } from "./chat-attachment-chips";
import { ChatInputEmoji } from "./chat-input-emoji";
import { useChatInput } from "../hooks/useChatInput";

interface ChatInputBarProps {
  onSendMessage: (payload: { body?: string; attachments?: File[] }) => Promise<unknown>;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

export function ChatInputBar({ onSendMessage, onTyping, disabled }: ChatInputBarProps) {
  const { t } = useTranslation();
  const {
    text, pendingFiles, isSending, textareaRef, fileInputRef,
    removePendingFile, handleTextChange, handleEmojiSelect, handleFileSelect, handleKeyDown, handleSubmit,
  } = useChatInput({ onSendMessage, onTyping, disabled });

  const canSubmit = (text.trim().length > 0 || pendingFiles.length > 0) && !isSending && !disabled;

  return (
    <div className="border-t border-border/60 bg-background/95 backdrop-blur-md">
      <ChatAttachmentChips files={pendingFiles} onRemove={removePendingFile} disabled={isSending} />

      <div className="flex items-end gap-1.5 p-2 sm:p-3">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
          onChange={handleFileSelect}
          disabled={disabled || isSending || pendingFiles.length >= 5}
          className="hidden"
        />

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isSending || pendingFiles.length >= 5}
          className="size-8 rounded-full text-muted-foreground hover:text-foreground shrink-0 mb-0.5"
          title={t("chat.input.attach_tooltip")}
        >
          <PaperclipIcon className="size-4.5" />
        </Button>

        <div className="flex-1 min-w-0 flex items-end gap-1 bg-muted/40 rounded-2xl border border-border/40 px-3 py-1.5 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={t("chat.input.placeholder")}
            disabled={disabled || isSending}
            rows={1}
            className="flex-1 min-h-[22px] max-h-[120px] resize-none bg-transparent text-sm leading-relaxed outline-hidden placeholder:text-muted-foreground/60 py-0.5"
          />
          <div className="shrink-0 mb-0.5">
            <ChatInputEmoji onSelect={handleEmojiSelect} disabled={disabled || isSending} />
          </div>
        </div>

        <Button
          type="button"
          size="icon"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="size-9 rounded-full shrink-0 mb-0.5 transition-all shadow-xs"
          title={t("chat.input.send_tooltip")}
        >
          {isSending ? <Loader2Icon className="size-4 animate-spin" /> : <SendHorizontalIcon className="size-4" />}
        </Button>
      </div>
    </div>
  );
}
