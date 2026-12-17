import { isTeamChannel } from "./conversation-display";
import type { Conversation } from "../types";

export type ConversationView = "all" | "unread" | "teams";

export function filterConversations(
  conversations: Conversation[],
  view: ConversationView,
  search: string,
  selectedId: number | null,
): Conversation[] {
  const query = search.trim().toLowerCase();

  return conversations.filter((conv) => {
    if (view === "unread" && !conv.unread_count && conv.id !== selectedId) return false;
    if (view === "teams" && !isTeamChannel(conv)) return false;
    if (!query) return true;

    return [
      conv.name,
      conv.other_user?.name,
      conv.other_user?.email,
      conv.subject?.meta?.church_name,
      conv.latest_message?.body,
    ].some((text) => text?.toLowerCase().includes(query));
  });
}
