/** Un sticker tal como lo guarda el mensaje: se sigue viendo aunque lo borren del paquete. */
export interface ChatSticker {
  id: number;
  name: string;
  url: string;
}

export interface ChatStickerPack {
  id: number;
  name: string;
  stickers: ChatSticker[];
}

/** Perfil de quien escribe en un chat. Nunca trae datos de contacto. */
export interface ChatMemberProfile {
  id: number;
  name: string;
  avatar: string | null;
  color: string | null;
  church_name: string | null;
  teams: string[];
  last_seen_at: string | null;
  is_me: boolean;
  can_message: boolean;
}
