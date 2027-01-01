"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { ChannelPeoplePanel } from "./channel-people-panel";
import { ChatDropOverlay } from "./chat-drop-overlay";
import { ChatHeader } from "./chat-header";
import { ChatHeaderActions } from "./chat-header-actions";
import { ChatInputBar } from "./chat-input-bar";
import { ChatMessageList } from "./chat-message-list";
import { ChatPaneProviders } from "./chat-pane-providers";
import { useChatMessages } from "../hooks/useChatMessages";
import { useEditChatMessage } from "../hooks/useEditChatMessage";
import { useEditedMessagesSocket } from "../hooks/useEditedMessagesSocket";
import { useFileDrop } from "../hooks/useFileDrop";
import { usePendingFiles } from "../hooks/usePendingFiles";
import { isTeamChannel } from "../utils/conversation-display";
import { registerOpenConversation } from "../utils/open-conversations";
import { canMentionIn } from "../utils/mentions";
import type { ChatMessage, Conversation } from "../types";

interface Props {
  conversation: Conversation;
  isOnlineUser: (userId: number) => boolean;
  onBack?: () => void;
  backClassName?: string;
}

export function ChatConversationPane({ conversation, isOnlineUser, onBack, backClassName }: Props) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const isTeam = isTeamChannel(conversation);
  const [isPeopleOpen, setIsPeopleOpen] = useState(false);
  const currentUserId = user?.id || 0;
  const chat = useChatMessages(conversation.id);
  const { pendingFiles, addFiles, removeFiles } = usePendingFiles();
  const { isDragging, dropHandlers } = useFileDrop(addFiles);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  useEffect(() => registerOpenConversation(conversation.id), [conversation.id]);
  const cancelReply = useCallback(() => setReplyTo(null), []);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const editMessage = useEditChatMessage(conversation.id);
  useEditedMessagesSocket(conversation.id);
  const startEdit = useCallback((m: ChatMessage) => { setReplyTo(null); setEditing(m); }, []);

  return (
    <ChatPaneProviders conversationId={conversation.id} onStartEdit={startEdit}>
    <div className="@container relative flex h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-background">
      <div className="relative flex min-w-0 flex-1 flex-col" {...dropHandlers}>
        <ChatHeader
          conversation={conversation}
          isOnline={conversation.other_user ? isOnlineUser(conversation.other_user.id) : false}
          isTyping={chat.isOtherUserTyping}
          onBack={onBack}
          backClassName={backClassName}
          actions={<ChatHeaderActions conversation={conversation} isTeam={isTeam} isPeopleOpen={isPeopleOpen}
            onTogglePeople={() => setIsPeopleOpen((open) => !open)} />}
        />

        <ChatMessageList
          messages={chat.messages}
          currentUserId={currentUserId}
          conversation={conversation}
          isLoading={chat.isLoading}
          hasOlderMessages={chat.hasOlderMessages}
          isFetchingOlderMessages={chat.isFetchingOlderMessages}
          onFetchOlderMessages={chat.fetchOlderMessages}
          loadMessage={chat.loadMessage}
          onReply={setReplyTo}
        />

        <ChatInputBar
          currentUserId={currentUserId}
          pendingFiles={pendingFiles}
          onAddFiles={addFiles}
          onRemoveFiles={removeFiles}
          replyTo={replyTo}
          onCancelReply={cancelReply}
          onSendMessage={chat.sendMessage}
          onTyping={chat.sendTypingWhisper}
          editing={editing}
          onCancelEdit={() => setEditing(null)}
          onSaveEdit={(message, body, mentions) => editMessage.mutateAsync({ message, body, mentions })}
          conversationId={conversation.id}
          canMention={canMentionIn(conversation)}
          disabled={chat.isLoading}
          placeholder={isTeam ? t("chat.team.composer") : undefined}
        />

        {isDragging ? <ChatDropOverlay conversation={conversation} /> : null}
      </div>

      {isTeam && isPeopleOpen ? (
        <ChannelPeoplePanel conversation={conversation} onClose={() => setIsPeopleOpen(false)} />
      ) : null}
    </div>
    </ChatPaneProviders>
  );
}
