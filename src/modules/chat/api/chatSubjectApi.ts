import type { Conversation } from "../types";
import type { ChannelPeople } from "../types/channel";

interface ConversationEnvelope {
  data?: Conversation;
  id?: number;
}

export async function openSubjectConversation(
  subjectType: string,
  subjectId: number,
): Promise<Conversation> {
  const res = await fetch("/api/chat/conversations/subject", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subject_type: subjectType, subject_id: subjectId }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Error opening conversation");
  }

  const json = (await res.json()) as ConversationEnvelope;
  return (json.data ?? json) as Conversation;
}

export async function getConversation(conversationId: number): Promise<Conversation> {
  const res = await fetch(`/api/chat/conversations/${conversationId}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Error fetching conversation");
  }

  const json = (await res.json()) as ConversationEnvelope;
  return (json.data ?? json) as Conversation;
}

export async function getChannelPeople(conversationId: number): Promise<ChannelPeople> {
  const res = await fetch(`/api/chat/conversations/${conversationId}/people`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Error fetching channel people");
  }

  return (await res.json()).data;
}
