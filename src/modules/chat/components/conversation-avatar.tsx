import { UsersIcon } from "lucide-react";
import { cn } from "cn";
import { ChatAvatar } from "./chat-avatar";
import { isTeamChannel } from "../utils/conversation-display";
import type { Conversation } from "../types";

interface Props {
  conversation: Conversation;
  isOnline?: boolean;
  large?: boolean;
}

/** Persona en círculo, equipo en cuadrado con su color y los demás grupos con un icono. */
export function ConversationAvatar({ conversation, isOnline, large }: Props) {
  const person = conversation.other_user;
  const size = large ? "size-16 text-lg" : "size-10";

  if (conversation.photo_url) {
    return <ChatAvatar name={conversation.name} avatarUrl={conversation.photo_url} size="lg" className={size} />;
  }

  if (person && conversation.type !== "subject") {
    return (
      <ChatAvatar
        name={person.name}
        avatarUrl={person.avatar}
        color={person.color}
        isOnline={isOnline}
        size="lg"
        className={size}
      />
    );
  }

  const isTeam = isTeamChannel(conversation);
  const color = isTeam ? conversation.subject?.meta?.color : null;

  return (
    <span
      aria-hidden="true"
      style={color ? { backgroundColor: color, color: "#ffffff" } : undefined}
      className={cn(
        "flex shrink-0 items-center justify-center font-semibold",
        size,
        isTeam ? "rounded-xl" : "rounded-full",
        !color && "bg-primary/10 text-primary",
      )}
    >
      {isTeam && conversation.name
        ? conversation.name.slice(0, 2).toUpperCase()
        : <UsersIcon className={large ? "size-7" : "size-5"} />}
    </span>
  );
}
