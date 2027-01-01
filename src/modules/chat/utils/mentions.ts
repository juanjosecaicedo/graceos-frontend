import type { ChatMention, Conversation, MentionablePerson } from "../types";

/** Los chats de dos personas no tienen menciones, como en WhatsApp. */
export const canMentionIn = (conversation: Conversation) => !["direct", "member_direct"].includes(conversation.type);

/** Lo que se escribe tras una @ al inicio o después de un espacio, hasta el cursor. */
const AT_QUERY = /(^|\s)@([^\s@]{0,30})$/;

/** La @ que se está escribiendo: dónde empieza y qué se busca; null si no hay. */
export function mentionQuery(text: string, caret: number): { start: number; query: string } | null {
  const match = AT_QUERY.exec(text.slice(0, caret));
  if (!match) return null;
  return { start: caret - match[2].length - 1, query: match[2] };
}

/** Sin tildes ni mayúsculas, para buscar «jose» y encontrar «José». */
const fold = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Las personas cuyo nombre o apellido empieza por lo buscado, como en WhatsApp. */
export function matchPeople(people: MentionablePerson[], query: string, limit = 8): MentionablePerson[] {
  const q = fold(query);
  return people.filter((p) => !q || fold(p.name).split(/\s+/).some((word) => word.startsWith(q))).slice(0, limit);
}

/** Pone «@Nombre » en lugar de lo escrito tras la @ y dice dónde queda el cursor. */
export function insertMention(text: string, start: number, caret: number, name: string) {
  const inserted = `@${name} `;
  return { text: text.slice(0, start) + inserted + text.slice(caret), caret: start + inserted.length };
}

/** Las menciones que siguen en el texto (si se borra «@Nombre», deja de contar). */
export function keptMentions(body: string, mentions: ChatMention[]): ChatMention[] {
  const seen = new Set<string>();
  return mentions.filter((m) => {
    const key = `${m.type}:${m.id}`;
    if (seen.has(key) || !body.includes(`@${m.name}`)) return false;
    seen.add(key);
    return true;
  });
}

export type MentionPiece = { text: string; mention?: ChatMention };

/** Parte un texto en trozos, marcando cada «@Nombre» de una persona mencionada. */
export function splitMentions(text: string, mentions: ChatMention[] | undefined): MentionPiece[] {
  if (!mentions?.length) return [{ text }];
  const names = [...mentions].sort((a, b) => b.name.length - a.name.length);
  const escaped = names.map((m) => `@${m.name}`.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pieces: MentionPiece[] = [];
  let last = 0;
  for (const match of text.matchAll(new RegExp(escaped.join("|"), "g"))) {
    const index = match.index ?? 0;
    if (index > last) pieces.push({ text: text.slice(last, index) });
    pieces.push({ text: match[0], mention: names.find((m) => `@${m.name}` === match[0]) });
    last = index + match[0].length;
  }
  if (last < text.length) pieces.push({ text: text.slice(last) });
  return pieces;
}
