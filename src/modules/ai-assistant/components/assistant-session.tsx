"use client";

import { Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useAssistantConversation } from "../hooks/useAssistantConversations";
import { AssistantChat } from "./assistant-chat";

interface Props {
  conversationId: string;
  /** A stored conversation: its messages are loaded before the chat mounts. */
  resumed: boolean;
}

export function AssistantSession({ conversationId, resumed }: Props) {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useAssistantConversation(resumed ? conversationId : null);

  if (resumed && isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2Icon className="size-4 animate-spin" /> {t("ai.assistant.history.loading")}
      </div>
    );
  }

  if (resumed && isError) {
    return <p className="flex-1 p-6 text-sm text-destructive">{t("ai.assistant.history.load_error")}</p>;
  }

  return <AssistantChat conversationId={conversationId} initialMessages={data?.messages ?? []} />;
}
