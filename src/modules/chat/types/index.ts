import type { ConversationSubject } from "./conversation-subject";
import type { ChatPoll } from "./poll";
import type { ChatReaction } from "./reaction";
import type { ChatSticker } from "./sticker";

export interface ChatUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  color?: string;
  is_active: boolean;
  last_seen_at?: string | null;
  churches?: Array<{ id: number; name?: string }>;
}

export interface ChatAttachment {
  id: number;
  file_name: string;
  file_size: number;
  mime_type: string;
  file_type: "image" | "document" | "audio";
  url: string;
  created_at?: string;
}

export interface ChatMessageSender {
  type?: "user" | "member";
  id: number;
  name: string;
  avatar?: string | null;
  color?: string | null;
}

export interface ChatReply {
  id: number;
  sender_id: number | null;
  sender_member_id?: number | null;
  sender?: ChatMessageSender | null;
  body: string | null;
  attachment?: Pick<ChatAttachment, "file_name" | "file_type"> | null;
  type?: ChatMessage["type"];
  sticker?: ChatSticker | null;
  is_deleted: boolean;
}

export interface SendMessagePayload {
  body?: string;
  attachments?: File[];
  reply_to_id?: number;
  sticker_id?: number;
}

export interface ChatMessage {
  id: number;
  conversation_id: number;
  sender_id: number | null;
  sender_member_id?: number | null;
  sender?: ChatMessageSender | null;
  sender_label?: string | null;
  body: string | null;
  type: "text" | "attachment" | "mixed" | "system" | "sticker" | "poll";
  metadata?: Record<string, unknown> | null;
  attachments: ChatAttachment[];
  reply_to_id?: number | null;
  reply_to?: ChatReply | null;
  reactions?: ChatReaction[];
  is_read?: boolean;
  is_deleted?: boolean;
  can_delete_for_everyone?: boolean;
  edited_at?: string | null; // última edición de su autor; null si nunca
  can_edit?: boolean; // texto propio, primeros 15 minutos
  poll?: ChatPoll | null;
  pinned_until?: string | null;
  created_at: string;
}

export type DeleteScope = "everyone" | "me";
export type { ConversationSubject, ConversationSubjectMeta } from "./conversation-subject";
export type { ChatSticker, ChatStickerPack, ChatMemberProfile } from "./sticker";
export type { PresenceUser } from "./presence";

export interface Conversation {
  id: number;
  type: "direct" | "group" | "subject";
  name?: string | null;
  /** Foto del grupo; null muestra sus iniciales o su icono. */
  photo_url?: string | null;
  /** Quien administra el grupo puede poner, cambiar o quitar su foto. */
  can_change_photo?: boolean;
  subject?: ConversationSubject | null;
  church_id?: number | null;
  last_message_at?: string | null;
  unread_count: number;
  other_user: ChatUser | null;
  latest_message?: ChatMessage | null;
  created_at: string;
  updated_at: string;
}
