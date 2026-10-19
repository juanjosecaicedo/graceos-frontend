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

export interface ChatMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender?: {
    id: number;
    name: string;
    avatar?: string | null;
    color?: string;
  };
  body: string | null;
  type: "text" | "attachment" | "mixed";
  metadata?: Record<string, unknown> | null;
  attachments: ChatAttachment[];
  is_read?: boolean;
  created_at: string;
}

export interface Conversation {
  id: number;
  type: "direct" | "group";
  church_id?: number | null;
  last_message_at?: string | null;
  unread_count: number;
  other_user: ChatUser | null;
  latest_message?: ChatMessage | null;
  created_at: string;
  updated_at: string;
}

export interface PresenceUser {
  id: number;
  name: string;
  email: string;
  avatar?: string | null;
  color?: string;
}
