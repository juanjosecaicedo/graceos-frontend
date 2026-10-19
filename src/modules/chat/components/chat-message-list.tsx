"use client";

import { useMemo } from "react";
import { CheckCheckIcon, Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
} from "@/components/ui/message-scroller";
import {
  MessageGroup,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/components/ui/message";
import { Button } from "@/components/ui/button";
import { ChatAvatar } from "./chat-avatar";
import { ChatAttachmentList } from "./chat-attachment-preview";
import { formatMessageTime } from "./chat-time-helper";
import type { ChatMessage, ChatUser } from "../types";

interface ChatMessageListProps {
  messages: ChatMessage[];
  currentUserId: number;
  otherUser: ChatUser | null;
  isLoading?: boolean;
  hasOlderMessages?: boolean;
  isFetchingOlderMessages?: boolean;
  onFetchOlderMessages?: () => void;
  isOtherUserTyping?: boolean;
}

interface GroupedMessages {
  senderId: number;
  messages: ChatMessage[];
}

export function ChatMessageList({
  messages,
  currentUserId,
  otherUser,
  isLoading,
  hasOlderMessages,
  isFetchingOlderMessages,
  onFetchOlderMessages,
  isOtherUserTyping,
}: ChatMessageListProps) {
  const { t } = useTranslation();

  // Group consecutive messages from the same sender within 2 minutes of each other
  const messageGroups = useMemo<GroupedMessages[]>(() => {
    const groups: GroupedMessages[] = [];
    if (!messages || messages.length === 0) return groups;

    let currentGroup: GroupedMessages = {
      senderId: messages[0].sender_id,
      messages: [messages[0]],
    };

    for (let i = 1; i < messages.length; i++) {
      const msg = messages[i];
      const prevMsg = messages[i - 1];

      const sameSender = msg.sender_id === prevMsg.sender_id;
      const timeDiffMs =
        new Date(msg.created_at).getTime() -
        new Date(prevMsg.created_at).getTime();
      const withinTwoMinutes = timeDiffMs < 2 * 60 * 1000;

      if (sameSender && withinTwoMinutes) {
        currentGroup.messages.push(msg);
      } else {
        groups.push(currentGroup);
        currentGroup = {
          senderId: msg.sender_id,
          messages: [msg],
        };
      }
    }
    groups.push(currentGroup);

    return groups;
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (messages.length === 0 && !isLoading) {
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

  return (
    <MessageScrollerProvider>
      <MessageScroller className="flex-1 min-h-0 bg-background/50">
        <MessageScrollerViewport className="p-4">
          <MessageScrollerContent className="gap-4 pb-2">
            {/* Load Older Messages Trigger */}
            {hasOlderMessages ? (
              <div className="flex justify-center my-2">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={onFetchOlderMessages}
                  disabled={isFetchingOlderMessages}
                  className="rounded-full text-xs text-muted-foreground hover:text-foreground"
                >
                  {isFetchingOlderMessages ? (
                    <>
                      <Loader2Icon className="size-3 animate-spin mr-1.5" />
                      {t("chat.messages.loading_older")}
                    </>
                  ) : (
                    t("chat.messages.load_older")
                  )}
                </Button>
              </div>
            ) : null}

            {/* Render message groups */}
            {messageGroups.map((group, groupIdx) => {
              const isMine = group.senderId === currentUserId;
              const sender = isMine
                ? null
                : group.messages[0]?.sender || {
                    id: otherUser?.id || 0,
                    name: otherUser?.name || t("chat.messages.user_fallback"),
                    avatar: otherUser?.avatar,
                    color: otherUser?.color,
                  };

              return (
                <MessageScrollerItem key={`group-${groupIdx}`}>
                  <MessageGroup
                    className={isMine ? "items-end" : "items-start"}
                  >
                    {group.messages.map((message, msgIdx) => {
                      const isLastInGroup =
                        msgIdx === group.messages.length - 1;
                      const isFirstInGroup = msgIdx === 0;

                      return (
                        <Message
                          key={message.id}
                          align={isMine ? "end" : "start"}
                          className="max-w-[90%] sm:max-w-[78%]"
                        >
                          {/* Avatar only shown for other user on the last message of the group */}
                          {!isMine && isLastInGroup ? (
                            <MessageAvatar className="mb-1">
                              <ChatAvatar
                                name={sender?.name}
                                avatarUrl={sender?.avatar}
                                color={sender?.color}
                                size="sm"
                              />
                            </MessageAvatar>
                          ) : !isMine ? (
                            <div className="w-8 shrink-0" />
                          ) : null}

                          <MessageContent className="min-w-0">
                            {/* Header: Sender name only on first message of group for interlocutor */}
                            {!isMine && isFirstInGroup ? (
                              <MessageHeader className="mb-0.5 text-[11px] font-semibold text-primary/80">
                                {sender?.name}
                              </MessageHeader>
                            ) : null}

                            {/* Bubble content */}
                            <div
                              className={`rounded-2xl px-3.5 py-2 text-sm shadow-xs ${
                                isMine
                                  ? "bg-primary text-primary-foreground rounded-br-xs"
                                  : "bg-muted text-foreground rounded-bl-xs border border-border/40"
                              }`}
                            >
                              {/* Text Body */}
                              {message.body ? (
                                <p className="whitespace-pre-wrap break-words leading-relaxed select-text">
                                  {message.body}
                                </p>
                              ) : null}

                              {/* Attachments */}
                              {message.attachments &&
                              message.attachments.length > 0 ? (
                                <div className={message.body ? "mt-2" : ""}>
                                  <ChatAttachmentList
                                    attachments={message.attachments}
                                    isMine={isMine}
                                  />
                                </div>
                              ) : null}
                            </div>

                            {/* Footer: timestamp & double-check */}
                            <MessageFooter className="gap-1 mt-0.5 text-[10px] text-muted-foreground/80">
                              <span>
                                {formatMessageTime(message.created_at)}
                              </span>
                              {isMine ? (
                                <CheckCheckIcon
                                  className={`size-3.5 ${
                                    message.is_read
                                      ? "text-sky-500 dark:text-sky-400"
                                      : "text-muted-foreground/60"
                                  }`}
                                />
                              ) : null}
                            </MessageFooter>
                          </MessageContent>
                        </Message>
                      );
                    })}
                  </MessageGroup>
                </MessageScrollerItem>
              );
            })}

            {/* Typing Indicator */}
            {isOtherUserTyping ? (
              <MessageScrollerItem>
                <div className="flex items-center gap-2 pl-2 text-xs text-muted-foreground animate-pulse">
                  <ChatAvatar
                    name={otherUser?.name}
                    avatarUrl={otherUser?.avatar}
                    color={otherUser?.color}
                    size="sm"
                  />
                  <span>
                    {t("chat.messages.is_typing", {
                      name: otherUser?.name || "",
                    })}
                  </span>
                </div>
              </MessageScrollerItem>
            ) : null}
          </MessageScrollerContent>
        </MessageScrollerViewport>

        {/* Floating Scroll to Bottom Button */}
        <MessageScrollerButton
          direction="end"
          className="shadow-lg border border-border/60"
        />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
