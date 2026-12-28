import type { ChatMessage } from "../types";
import type { ChatPinsResponse, ChatPoll, PinDuration } from "../types/poll";

async function send<T>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Chat request failed");
  return json as T;
}

const base = (conversationId: number) => `/api/chat/conversations/${conversationId}`;

export interface CreatePollPayload {
  question: string;
  options: string[];
  allows_multiple: boolean;
}

export const createPoll = (conversationId: number, payload: CreatePollPayload) =>
  send<{ data: ChatMessage }>(`${base(conversationId)}/polls`, "POST", payload);

/** Las opciones elegidas reemplazan el voto anterior; vacío lo quita. */
export const votePoll = (conversationId: number, messageId: number, optionIds: number[]) =>
  send<{ data: { id: number; poll: ChatPoll } }>(
    `${base(conversationId)}/messages/${messageId}/poll/votes`, "PUT", { option_ids: optionIds });

export const getPins = (conversationId: number) =>
  send<{ data: ChatPinsResponse }>(`${base(conversationId)}/pins`, "GET");

/** Fija por un tiempo o, con duración null, desfija. */
export const pinMessage = (conversationId: number, messageId: number, duration: PinDuration | null) =>
  send<{ data: ChatPinsResponse }>(
    `${base(conversationId)}/messages/${messageId}/pin`, duration ? "PUT" : "DELETE",
    duration ? { duration } : undefined);
