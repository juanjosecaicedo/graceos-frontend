import type { ChatMessage, SendMessagePayload } from "../types";

/** Cambia el texto de un mensaje propio (primeros 15 minutos). */
export async function editChatMessage(
  conversationId: number,
  messageId: number,
  body: string,
  mentions?: SendMessagePayload["mentions"],
): Promise<{ message: string; data: ChatMessage }> {
  const res = await fetch(`/api/chat/conversations/${conversationId}/messages/${messageId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(mentions ? { body, mentions } : { body }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Error editing message");
  }
  return res.json();
}
