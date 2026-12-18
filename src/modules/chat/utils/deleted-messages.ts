import type { InfiniteData } from "@tanstack/react-query";
import type { ChatMessage } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;

function mapMessages(old: MsgPages | undefined, map: (messages: ChatMessage[]) => ChatMessage[]) {
  if (!old?.pages) return old;
  return { ...old, pages: old.pages.map((page) => ({ ...page, data: map(page.data) })) };
}

/** Deja el aviso en su lugar y marca como eliminadas las citas a él. */
export function markMessageDeleted(old: MsgPages | undefined, id: number): MsgPages | undefined {
  return mapMessages(old, (messages) => messages.map((m) => {
    if (m.id === id) {
      return { ...m, body: null, attachments: [], reply_to: null, reply_to_id: null, is_deleted: true, can_delete_for_everyone: false };
    }
    if (m.reply_to?.id === id) {
      return { ...m, reply_to: { ...m.reply_to, body: null, attachment: null, is_deleted: true } };
    }
    return m;
  }));
}

export function removeMessage(old: MsgPages | undefined, id: number): MsgPages | undefined {
  return mapMessages(old, (messages) => messages.filter((m) => m.id !== id));
}
