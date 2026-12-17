"use client";

import { useTranslation } from "@/context/i18n-context";
import { ConversationAvatar } from "./conversation-avatar";
import { getConversationTitle, getSubjectMetaText } from "../utils/conversation-display";
import type { Conversation } from "../types";

export function ChatEmptyMessages({ conversation }: { conversation: Conversation | null }) {
  const { t, locale } = useTranslation();
  const title = getConversationTitle(conversation, t("chat.messages.conversation"));
  const subjectMeta = getSubjectMetaText(conversation, locale, (count) =>
    t("chat.subject.people_count", { count }),
  );

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      {conversation ? <ConversationAvatar conversation={conversation} large /> : null}
      <h3 className="mt-3 text-base font-semibold text-foreground">{title}</h3>
      {subjectMeta ? (
        <p className="mt-0.5 text-xs text-muted-foreground">{subjectMeta}</p>
      ) : null}
      <p className="mt-1 text-xs text-muted-foreground max-w-xs">
        {t("chat.messages.empty_state_desc")}
      </p>
    </div>
  );
}
