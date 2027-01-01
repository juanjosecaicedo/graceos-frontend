import type { InfiniteData } from "@tanstack/react-query";
import type { ChatMention, ChatMessage } from "../types";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;

/** Cuánto tiempo puede su autor cambiar el texto, como en WhatsApp. */
export const EDIT_WINDOW_MS = 15 * 60 * 1000;

/** Si el usuario aún puede editar el mensaje en este momento. */
export function canEditNow(message: ChatMessage, now = Date.now()): boolean {
  return !!message.can_edit && !message.is_deleted
    && now - new Date(message.created_at).getTime() < EDIT_WINDOW_MS;
}

/** Pone el texto nuevo (y sus menciones, si llegan) en el mensaje y en las citas a él. */
export function applyMessageEdit(
  old: MsgPages | undefined,
  id: number,
  body: string,
  editedAt: string | null,
  mentions?: ChatMention[],
): MsgPages | undefined {
  if (!old?.pages) return old;
  return {
    ...old,
    pages: old.pages.map((page) => ({
      ...page,
      data: page.data.map((m) => {
        if (m.id === id) return { ...m, body, edited_at: editedAt, ...(mentions ? { mentions } : {}) };
        if (m.reply_to?.id === id) return { ...m, reply_to: { ...m.reply_to, body } };
        return m;
      }),
    })),
  };
}
