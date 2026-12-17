"use client";

import { ArrowDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MessageScrollerButton } from "@/components/ui/message-scroller";
import { useTranslation } from "@/context/i18n-context";

export function ChatScrollToEnd({ newCount }: { newCount: number }) {
  const { t } = useTranslation();
  const label =
    newCount === 0
      ? t("chat.messages.scroll_to_end")
      : newCount === 1
        ? t("chat.messages.new_message_one")
        : t("chat.messages.new_messages_other", { count: newCount });

  return (
    <MessageScrollerButton
      direction="end"
      render={<Button variant={newCount ? "default" : "outline"} size="lg" />}
      className={
        newCount
          ? "rounded-full border-primary bg-primary px-4 text-primary-foreground shadow-lg hover:bg-primary/90 hover:text-primary-foreground"
          : "rounded-full px-4 shadow-lg"
      }
    >
      <span aria-live="polite">{label}</span>
      <ArrowDownIcon aria-hidden="true" />
    </MessageScrollerButton>
  );
}
