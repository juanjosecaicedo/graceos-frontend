"use client";

import { useState, type ReactNode } from "react";
import { ChatEditContext } from "./chat-edit-context";
import { ChatMemberProfileDialog } from "./chat-member-profile-dialog";
import { ChatProfileContext } from "./chat-profile-context";
import { useConversationUpdatedSocket } from "../hooks/useConversationUpdatedSocket";
import { useReactionsSocket } from "../hooks/useReactionsSocket";
import type { ChatMessage } from "../types";

interface Props {
  conversationId: number;
  onStartEdit: (message: ChatMessage) => void;
  children: ReactNode;
}

/** Lo que las filas del chat abren sin recibirlo por props: editar y ver un perfil. */
export function ChatPaneProviders({ conversationId, onStartEdit, children }: Props) {
  const [profileId, setProfileId] = useState<number | null>(null);
  useConversationUpdatedSocket(conversationId);
  useReactionsSocket(conversationId);

  return (
    <ChatEditContext.Provider value={onStartEdit}>
      <ChatProfileContext.Provider value={setProfileId}>
        {children}
        <ChatMemberProfileDialog
          conversationId={conversationId}
          memberId={profileId}
          onClose={() => setProfileId(null)}
        />
      </ChatProfileContext.Provider>
    </ChatEditContext.Provider>
  );
}
