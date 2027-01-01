import type { MentionablePerson } from "../types";

/** Quienes se pueden mencionar con @ en un grupo o canal (vacío en chats de dos). */
export async function getMentionable(conversationId: number): Promise<MentionablePerson[]> {
  const res = await fetch(`/api/chat/conversations/${conversationId}/mentionable`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Error fetching mentionable people");
  }
  return (await res.json()).data;
}
