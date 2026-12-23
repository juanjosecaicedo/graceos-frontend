"use client";

import { ChannelPeopleButton } from "./channel-people-button";
import { ConversationPhotoMenu } from "./conversation-photo-menu";
import type { Conversation } from "../types";

interface Props {
  conversation: Conversation;
  isTeam: boolean;
  isPeopleOpen: boolean;
  onTogglePeople: () => void;
}

export function ChatHeaderActions({ conversation, isTeam, isPeopleOpen, onTogglePeople }: Props) {
  if (!isTeam && !conversation.can_change_photo) return null;

  return (
    <div className="ml-auto flex shrink-0 items-center gap-1">
      {conversation.can_change_photo ? <ConversationPhotoMenu conversation={conversation} /> : null}
      {isTeam ? <ChannelPeopleButton isOpen={isPeopleOpen} onToggle={onTogglePeople} /> : null}
    </div>
  );
}
