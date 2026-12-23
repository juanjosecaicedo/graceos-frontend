import type { ChatMemberProfile, ChatStickerPack, Conversation } from "../types";

async function parse<T>(res: Response, fallback: string): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || fallback);
  }
  return res.json();
}

/** Stickers, foto del grupo y perfil de quien escribe. */
export const chatExtrasApi = {
  async getStickers(): Promise<ChatStickerPack[]> {
    const json = await parse<{ data: ChatStickerPack[] }>(await fetch("/api/chat/stickers"), "Error fetching stickers");
    return json.data;
  },

  async getMemberProfile(conversationId: number, memberId: number): Promise<ChatMemberProfile> {
    const res = await fetch(`/api/chat/conversations/${conversationId}/members/${memberId}`);
    const json = await parse<{ data: ChatMemberProfile }>(res, "Error fetching profile");
    return json.data;
  },

  async setPhoto(conversationId: number, photo: File): Promise<Conversation> {
    const form = new FormData();
    form.append("photo", photo);
    const res = await fetch(`/api/chat/conversations/${conversationId}/photo`, { method: "POST", body: form });
    const json = await parse<{ data: Conversation }>(res, "Error updating photo");
    return json.data;
  },

  async removePhoto(conversationId: number): Promise<Conversation> {
    const res = await fetch(`/api/chat/conversations/${conversationId}/photo`, { method: "DELETE" });
    const json = await parse<{ data: Conversation }>(res, "Error removing photo");
    return json.data;
  },
};
