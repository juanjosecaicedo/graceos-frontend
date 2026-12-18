"use client";

import { SmileIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import {
  EmojiPicker,
  EmojiPickerTrigger,
  EmojiPickerContent,
  type EmojiPickerSelection,
} from "@/components/reui/emoji-picker";

interface Props {
  onSelect: (selection: EmojiPickerSelection) => void;
  disabled?: boolean;
}

export function ChatInputEmoji({ onSelect, disabled }: Props) {
  const { t, locale } = useTranslation();

  return (
    <EmojiPicker onEmojiSelect={onSelect} locale={locale === "es" ? "es" : "en"}>
      <EmojiPickerTrigger asChild variant="ghost">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          className="size-11 shrink-0 rounded-xl text-muted-foreground hover:text-foreground"
          title={t("chat.input.emoji_tooltip")}
          aria-label={t("chat.input.emoji_tooltip")}
        >
          <SmileIcon className="size-5" aria-hidden="true" />
        </Button>
      </EmojiPickerTrigger>
      <EmojiPickerContent align="end" side="top" className="shadow-xl" />
    </EmojiPicker>
  );
}
