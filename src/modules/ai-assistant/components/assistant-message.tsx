"use client";

import { isToolUIPart, type UIMessage } from "ai";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { AssistantToolCall } from "./assistant-tool-call";
import { AssistantMessageActions } from "./assistant-message-actions";

interface Props {
  message: UIMessage;
  isLast: boolean;
  isStreaming: boolean;
  onRegenerate: () => void;
}

/** Text parts render as Markdown (tables included); tool parts as collapsible cards. */
export function AssistantMessage({ message, isLast, isStreaming, onRegenerate }: Props) {
  const isAssistant = message.role === "assistant";

  return (
    <Message from={message.role}>
      <MessageContent>
        {message.parts.map((part, index) => {
          const key = `${message.id}-${index}`;
          if (part.type === "text") {
            return isAssistant ? (
              <MessageResponse key={key} isAnimating={isStreaming}>
                {part.text}
              </MessageResponse>
            ) : (
              <p key={key} className="whitespace-pre-wrap">
                {part.text}
              </p>
            );
          }
          if (isToolUIPart(part)) return <AssistantToolCall key={key} part={part} />;
          return null;
        })}
      </MessageContent>
      {isAssistant && !isStreaming && (
        <AssistantMessageActions message={message} canRegenerate={isLast} onRegenerate={onRegenerate} />
      )}
    </Message>
  );
}
