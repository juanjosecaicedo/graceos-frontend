"use client";

import { PlusIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import {
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerTrigger,
  type EmojiPickerSelection,
} from "@/components/reui/emoji-picker";

/** «+»: reaccionar con cualquier emoji. */
export function ChatReactMore({ onPick }: { onPick: (emoji: string) => void }) {
  const { t, locale } = useTranslation();
  const select = (sel: EmojiPickerSelection) => {
    const emoji = sel.value || sel.emoji?.emoji || "";
    if (emoji) onPick(emoji);
  };

  return (
    <EmojiPicker onEmojiSelect={select} locale={locale === "es" ? "es" : "en"}>
      <EmojiPickerTrigger asChild variant="ghost">
        <button
          type="button"
          title={t("chat.reactions.more")}
          aria-label={t("chat.reactions.more")}
          className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground hover:text-foreground"
        >
          <PlusIcon className="size-5" aria-hidden="true" />
        </button>
      </EmojiPickerTrigger>
      <EmojiPickerContent align="center" side="top" className="shadow-xl" />
    </EmojiPicker>
  );
}
