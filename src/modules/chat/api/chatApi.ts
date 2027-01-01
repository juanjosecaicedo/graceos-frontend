import type { ChatMessage, ChatUser, Conversation, DeleteScope, SendMessagePayload } from "../types";

export const chatApi = {
  async getContacts(search?: string): Promise<ChatUser[]> {
    const params = new URLSearchParams();
    if (search) params.set("search", search);

    const res = await fetch(`/api/chat/contacts?${params.toString()}`);
    if (!res.ok) throw new Error("Error fetching contacts");
    const json = await res.json();
    return json.data || json;
  },

  async getConversations(): Promise<Conversation[]> {
    const res = await fetch("/api/chat/conversations");
    if (!res.ok) throw new Error("Error fetching conversations");
    const json = await res.json();
    return json.data || json;
  },

  async createConversation(userId: number): Promise<{ conversation: Conversation }> {
    const res = await fetch("/api/chat/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Error creating conversation");
    }
    return res.json();
  },

  async getMessages(
    conversationId: number,
    params?: { per_page?: number; before_id?: number }
  ): Promise<{ data: ChatMessage[]; meta?: { current_page: number; last_page: number; total: number } }> {
    const query = new URLSearchParams();
    if (params?.per_page) query.set("per_page", String(params.per_page));
    if (params?.before_id) query.set("before_id", String(params.before_id));

    const res = await fetch(`/api/chat/conversations/${conversationId}/messages?${query.toString()}`);
    if (!res.ok) throw new Error("Error fetching messages");
    return res.json();
  },

  async sendMessage(
    conversationId: number,
    { attachments, ...payload }: SendMessagePayload
  ): Promise<{ data: ChatMessage }> {
    const url = `/api/chat/conversations/${conversationId}/messages`;
    let init: RequestInit = {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    };

    if (attachments?.length) {
      const formData = new FormData();
      if (payload.body) formData.append("body", payload.body);
      if (payload.reply_to_id) formData.append("reply_to_id", String(payload.reply_to_id));
      payload.mentions?.forEach((m, i) => { formData.append(`mentions[${i}][type]`, m.type); formData.append(`mentions[${i}][id]`, String(m.id)); });
      for (const file of attachments) formData.append("attachments", file);
      init = { body: formData };
    }

    const res = await fetch(url, { method: "POST", ...init });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Error sending message");
    }
    return res.json();
  },

  async deleteMessage(conversationId: number, messageId: number, scope: DeleteScope): Promise<{ message: string }> {
    const res = await fetch(`/api/chat/conversations/${conversationId}/messages/${messageId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ for: scope }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Error deleting message");
    }
    return res.json();
  },

  async markAsRead(conversationId: number): Promise<{ message: string }> {
    const res = await fetch(`/api/chat/conversations/${conversationId}/read`, {
      method: "POST",
    });
    if (!res.ok) throw new Error("Error marking conversation as read");
    return res.json();
  },

  async sendHeartbeat(): Promise<{ status: string; last_seen_at?: string }> {
    const res = await fetch("/api/chat/heartbeat", { method: "POST" });
    if (!res.ok) throw new Error("Error updating heartbeat");
    return res.json();
  },
};
