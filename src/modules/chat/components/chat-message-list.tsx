"use client";

import { Loader2Icon } from "lucide-react";
import { MessageScrollerProvider } from "@/components/ui/message-scroller";
import { ChatEmptyMessages } from "./chat-empty-messages";
import { ChatMessageScroller, type ChatMessageScrollerProps } from "./chat-message-scroller";

interface Props extends ChatMessageScrollerProps {
  isLoading?: boolean;
}

export function ChatMessageList({ isLoading, ...props }: Props) {
  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (props.messages.length === 0) return <ChatEmptyMessages conversation={props.conversation} />;

  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="end" scrollEdgeThreshold={80}>
      <ChatMessageScroller {...props} />
    </MessageScrollerProvider>
  );
}
