"use client";

import { UsersIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { ChatAvatar } from "./chat-avatar";
import { getConversationTitle, getSubjectMetaText } from "../utils/conversation-display";
import type { Conversation } from "../types";

export function ChatEmptyMessages({ conversation }: { conversation: Conversation | null }) {
  const { t, locale } = useTranslation();
  const otherUser = conversation?.other_user ?? null;
  const isSubject = conversation?.type === "subject" || !otherUser;
  const title = getConversationTitle(conversation, t("chat.messages.conversation"));
  const subjectMeta = getSubjectMetaText(conversation, locale, (count) =>
    t("chat.subject.people_count", { count }),
  );

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      {isSubject ? (
        <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
          <UsersIcon className="size-7" />
        </div>
      ) : (
        <ChatAvatar
          name={otherUser.name}
          avatarUrl={otherUser.avatar}
          color={otherUser.color}
          size="lg"
          className="size-16 text-lg mb-3"
        />
      )}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {subjectMeta ? (
        <p className="mt-0.5 text-xs text-muted-foreground">{subjectMeta}</p>
      ) : null}
      <p className="mt-1 text-xs text-muted-foreground max-w-xs">
        {t("chat.messages.empty_state_desc")}
      </p>
    </div>
  );
}
