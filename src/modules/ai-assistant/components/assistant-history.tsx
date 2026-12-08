"use client";

import { Loader2Icon, MessageSquareIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useAssistantConversations, useDeleteAssistantConversation } from "../hooks/useAssistantConversations";

interface Props {
  activeId: string;
  onOpen: (id: string) => void;
  /** Called when the open conversation is deleted, so the sheet starts a new one. */
  onDeletedActive: () => void;
}

const formatDate = (value: string, locale: string) =>
  new Date(value).toLocaleString(locale === "en" ? "en" : "es", { dateStyle: "medium", timeStyle: "short" });

/** The user's 30 most recent conversations. They are deleted after 90 days without activity. */
export function AssistantHistory({ activeId, onOpen, onDeletedActive }: Props) {
  const { t, locale } = useTranslation();
  const { data: conversations = [], isLoading } = useAssistantConversations(true);
  const remove = useDeleteAssistantConversation();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pt-4 pb-2">
        <h3 className="text-sm font-semibold">{t("ai.assistant.history.title")}</h3>
        <p className="text-xs text-muted-foreground">{t("ai.assistant.history.retention")}</p>
      </div>
      {isLoading && <Loader2Icon className="m-6 size-4 animate-spin text-muted-foreground" />}
      {!isLoading && conversations.length === 0 && (
        <p className="px-4 py-6 text-sm text-muted-foreground">{t("ai.assistant.history.empty")}</p>
      )}
      <ul className="flex-1 overflow-y-auto px-2 pb-4">
        {conversations.map((conversation) => (
          <li key={conversation.id} className={cn("group flex items-center gap-1 rounded-lg hover:bg-muted", conversation.id === activeId && "bg-primary/5")}>
            <button type="button" onClick={() => onOpen(conversation.id)} className="flex min-w-0 flex-1 items-center gap-3 px-2 py-2.5 text-left">
              <MessageSquareIcon className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm">{conversation.title || t("ai.assistant.history.untitled")}</span>
                <span className="text-xs text-muted-foreground">{formatDate(conversation.updated_at, locale)}</span>
              </span>
            </button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="mr-1 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              aria-label={t("ai.assistant.history.delete", { title: conversation.title })}
              disabled={remove.isPending}
              onClick={() => remove.mutate(conversation.id, { onSuccess: () => conversation.id === activeId && onDeletedActive() })}
            >
              <Trash2Icon className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
