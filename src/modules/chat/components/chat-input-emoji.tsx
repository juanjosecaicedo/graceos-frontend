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
      <EmojiPickerTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          disabled={disabled}
          className="size-7 rounded-full text-muted-foreground hover:text-foreground"
          title={t("chat.input.emoji_tooltip")}
        >
          <SmileIcon className="size-4" />
        </Button>
      </EmojiPickerTrigger>
      <EmojiPickerContent align="end" side="top" className="shadow-xl" />
    </EmojiPicker>
  );
}
