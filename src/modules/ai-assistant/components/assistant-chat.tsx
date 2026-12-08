"use client";

import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { useTranslation } from "@/context/i18n-context";
import type { UIMessage } from "ai";
import { useAssistantChat } from "../hooks/useAssistantChat";
import { AssistantWelcome } from "./assistant-welcome";
import { AssistantMessage } from "./assistant-message";
import { AssistantThinking } from "./assistant-thinking";
import { AssistantError } from "./assistant-error";
import { AssistantComposer } from "./assistant-composer";

interface Props {
  conversationId: string;
  initialMessages: UIMessage[];
}

export function AssistantChat({ conversationId, initialMessages }: Props) {
  const { t } = useTranslation();
  const chat = useAssistantChat(conversationId, initialMessages);
  const { messages, status, error } = chat;
  const send = (text: string) => chat.sendMessage({ text });
  const busy = status === "submitted" || status === "streaming";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {messages.length === 0 ? (
        <AssistantWelcome onPick={send} />
      ) : (
        <Conversation>
          <ConversationContent>
            {messages.map((message, index) => (
              <AssistantMessage
                key={message.id}
                message={message}
                isLast={index === messages.length - 1}
                isStreaming={busy && index === messages.length - 1}
                onRegenerate={() => chat.regenerate()}
              />
            ))}
            {status === "submitted" && <AssistantThinking />}
            {error && <AssistantError error={error} onRetry={() => chat.regenerate()} />}
          </ConversationContent>
          <ConversationScrollButton label={t("ai.assistant.scroll_bottom")} />
        </Conversation>
      )}
      <AssistantComposer status={status} onSubmit={send} onStop={chat.stop} />
    </div>
  );
}
