import type { ChannelPerson } from "./channel";

/** Alguien mencionado con @ en un mensaje de grupo, como en WhatsApp. */
export interface ChatMention {
  type: "user" | "member";
  id: number;
  name: string;
}

/** Alguien que se puede mencionar: la misma forma que las personas de un canal. */
export type MentionablePerson = ChannelPerson;
