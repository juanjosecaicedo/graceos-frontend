import type { ChannelPerson } from "./channel";

/** «all» es @todos: todo el grupo, como en WhatsApp (solo para sus líderes). */
export type MentionType = "user" | "member" | "all";

/** Alguien mencionado con @ en un mensaje de grupo, como en WhatsApp. */
export interface ChatMention {
  type: MentionType;
  id: number;
  name: string;
}

/** Alguien que se puede mencionar (o @todos, primero para los líderes). */
export type MentionablePerson = Omit<ChannelPerson, "type"> & { type: MentionType };
