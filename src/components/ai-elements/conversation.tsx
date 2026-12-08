"use client";

// AI Elements (https://ui.shadcn.com/docs/ai-elements) · Conversation, trimmed for this project.
import type { ComponentProps } from "react";
import { ArrowDownIcon } from "lucide-react";
import { StickToBottom, useStickToBottomContext } from "use-stick-to-bottom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ConversationProps = ComponentProps<typeof StickToBottom>;

export const Conversation = ({ className, ...props }: ConversationProps) => (
  <StickToBottom
    className={cn("relative flex-1 overflow-y-hidden", className)}
    initial="smooth"
    resize="smooth"
    role="log"
    {...props}
  />
);

export type ConversationContentProps = ComponentProps<typeof StickToBottom.Content>;

export const ConversationContent = ({ className, ...props }: ConversationContentProps) => (
  <StickToBottom.Content className={cn("flex flex-col gap-6 p-4", className)} {...props} />
);

export type ConversationScrollButtonProps = ComponentProps<typeof Button> & { label: string };

export const ConversationScrollButton = ({ className, label, ...props }: ConversationScrollButtonProps) => {
  const { isAtBottom, scrollToBottom } = useStickToBottomContext();

  if (isAtBottom) return null;

  return (
    <Button
      className={cn("absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full shadow-sm", className)}
      onClick={() => scrollToBottom()}
      size="icon"
      type="button"
      variant="outline"
      aria-label={label}
      {...props}
    >
      <ArrowDownIcon className="size-4" />
    </Button>
  );
};
