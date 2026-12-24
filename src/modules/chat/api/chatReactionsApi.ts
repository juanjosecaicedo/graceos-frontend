import type { ChatReaction } from "../types/reaction";

/** Pone, cambia o quita (emoji null) la reacción propia a un mensaje. */
export async function reactToMessage(
  conversationId: number,
  messageId: number,
  emoji: string | null,
): Promise<{ data: { id: number; reactions: ChatReaction[] } }> {
  const res = await fetch(`/api/chat/conversations/${conversationId}/messages/${messageId}/reaction`, {
    method: emoji ? "PUT" : "DELETE",
    headers: { "Content-Type": "application/json" },
    body: emoji ? JSON.stringify({ emoji }) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Error reacting to message");
  return json;
}
