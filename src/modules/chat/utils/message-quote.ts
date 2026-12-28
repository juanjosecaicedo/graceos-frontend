import type { ChatMessage, ChatReply } from "../types";
import { plainText } from "./format-text";

type TranslationFn = (key: string, params?: Record<string, string | number>) => string;

export function getAttachmentLabel(
  attachment: { file_name: string; file_type: string } | null | undefined,
  t: TranslationFn,
): string {
  if (!attachment) return t("chat.notifications.attachment");
  return attachment.file_type === "image" ? t("chat.reply.photo") : attachment.file_name;
}

export function getMessageExcerpt(message: ChatMessage, t: TranslationFn): string {
  if (message.is_deleted) return t("chat.delete.notice_other");
  if (message.type === "sticker") return t("chat.sticker.label");
  if (message.type === "poll") return `📊 ${message.body ?? t("chat.poll.label")}`;
  return message.body ? plainText(message.body) : getAttachmentLabel(message.attachments?.[0], t);
}

export function getQuoteExcerpt(quote: ChatReply, t: TranslationFn): string {
  if (quote.is_deleted) return t("chat.reply.deleted");
  if (quote.type === "sticker") return t("chat.sticker.label");
  if (quote.type === "poll") return `📊 ${quote.body ?? t("chat.poll.label")}`;
  return quote.body ? plainText(quote.body) : getAttachmentLabel(quote.attachment, t);
}

export function isMessageMine(
  message: Pick<ChatMessage, "sender_id">,
  currentUserId: number,
): boolean {
  return message.sender_id !== null && message.sender_id === currentUserId;
}
