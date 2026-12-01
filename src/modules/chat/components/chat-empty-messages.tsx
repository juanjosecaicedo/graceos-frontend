"use client";

import { useTranslation } from "@/context/i18n-context";
import { ChatAvatar } from "./chat-avatar";
import type { ChatUser } from "../types";

export function ChatEmptyMessages({ otherUser }: { otherUser: ChatUser | null }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      <ChatAvatar
        name={otherUser?.name}
        avatarUrl={otherUser?.avatar}
        color={otherUser?.color}
        size="lg"
        className="size-16 text-lg mb-3"
      />
      <h3 className="text-base font-semibold text-foreground">
        {otherUser?.name || t("chat.messages.conversation")}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground max-w-xs">
        {t("chat.messages.empty_state_desc")}
      </p>
    </div>
  );
}

