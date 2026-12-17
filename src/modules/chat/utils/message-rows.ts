import { isSameDay } from "date-fns";
import { getMessageSenderKey } from "./conversation-display";
import type { ChatMessage } from "../types";

const GROUP_WINDOW_MS = 5 * 60 * 1000;

export interface MessageRow {
  message: ChatMessage;
  starts_day: boolean;
  is_first: boolean;
  is_last: boolean;
}

function continuesGroup(prev: ChatMessage | undefined, next: ChatMessage | undefined): boolean {
  if (!prev || !next || prev.type === "system" || next.type === "system") return false;
  if (getMessageSenderKey(prev) !== getMessageSenderKey(next)) return false;
  const prevDate = new Date(prev.created_at);
  const nextDate = new Date(next.created_at);
  return isSameDay(prevDate, nextDate) && nextDate.getTime() - prevDate.getTime() < GROUP_WINDOW_MS;
}

/** Une los mensajes seguidos de una misma persona y marca los cambios de día. */
export function buildMessageRows(messages: ChatMessage[], dividerId: number | null): MessageRow[] {
  return messages.map((message, index) => {
    const prev = messages[index - 1];
    const next = messages[index + 1];
    return {
      message,
      starts_day: !prev || !isSameDay(new Date(prev.created_at), new Date(message.created_at)),
      is_first: !continuesGroup(prev, message) || message.id === dividerId,
      is_last: !continuesGroup(message, next) || next?.id === dividerId,
    };
  });
}
