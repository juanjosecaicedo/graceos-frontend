"use client";

import { useState, type ReactNode } from "react";
import { ChatEditContext } from "./chat-edit-context";
import { ChatMemberProfileDialog } from "./chat-member-profile-dialog";
import { ChatPollContext } from "./chat-poll-context";
import { ChatPollCreateDialog } from "./chat-poll-create-dialog";
import { ChatProfileContext } from "./chat-profile-context";
import { useConversationUpdatedSocket } from "../hooks/useConversationUpdatedSocket";
import { usePollsSocket } from "../hooks/usePollsSocket";
import { useReactionsSocket } from "../hooks/useReactionsSocket";
import type { ChatMessage } from "../types";

interface Props {
  conversationId: number;
  onStartEdit: (message: ChatMessage) => void;
  children: ReactNode;
}

/** Lo que las filas del chat abren sin recibirlo por props: editar, ver un perfil y crear una encuesta. */
export function ChatPaneProviders({ conversationId, onStartEdit, children }: Props) {
  const [profileId, setProfileId] = useState<number | null>(null);
  useConversationUpdatedSocket(conversationId);
  useReactionsSocket(conversationId);
  usePollsSocket(conversationId);
  const [isPollOpen, setIsPollOpen] = useState(false);

  return (
    <ChatEditContext.Provider value={onStartEdit}>
      <ChatProfileContext.Provider value={setProfileId}>
      <ChatPollContext.Provider value={() => setIsPollOpen(true)}>
        {children}
        <ChatMemberProfileDialog
          conversationId={conversationId}
          memberId={profileId}
          onClose={() => setProfileId(null)}
        />
        <ChatPollCreateDialog conversationId={conversationId} open={isPollOpen} onOpenChange={setIsPollOpen} />
      </ChatPollContext.Provider>
      </ChatProfileContext.Provider>
    </ChatEditContext.Provider>
  );
}
