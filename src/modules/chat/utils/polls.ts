import type { InfiniteData } from "@tanstack/react-query";
import type { ChatMessage } from "../types";
import type { ChatPoll, ChatPollVote } from "../types/poll";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;

export const isMyVote = (vote: ChatPollVote, currentUserId: number) =>
  vote.type === "user" && vote.id === currentUserId;

/** Opciones que eligió quien mira. */
export function myOptionIds(poll: ChatPoll, currentUserId: number): number[] {
  return poll.options.filter((o) => o.votes.some((v) => isMyVote(v, currentUserId))).map((o) => o.id);
}

/** Cuántas personas votaron (con varias respuestas, una persona cuenta una vez). */
export function votersCount(poll: ChatPoll): number {
  return new Set(poll.options.flatMap((o) => o.votes.map((v) => `${v.type}:${v.id}`))).size;
}

/** Tocar una opción: la elige o la quita; con una sola respuesta, reemplaza la anterior. */
export function toggleOption(poll: ChatPoll, mine: number[], optionId: number): number[] {
  if (mine.includes(optionId)) return mine.filter((id) => id !== optionId);
  return poll.allows_multiple ? [...mine, optionId] : [optionId];
}

/** La encuesta con el voto propio ya aplicado, para verlo al instante. */
export function withMyVotes(poll: ChatPoll, me: { id: number; name: string }, optionIds: number[]): ChatPoll {
  return {
    ...poll,
    options: poll.options.map((o) => {
      const others = o.votes.filter((v) => !isMyVote(v, me.id));
      const mine: ChatPollVote = { type: "user", id: me.id, name: me.name, avatar: null, color: null, voted_at: new Date().toISOString() };
      return { ...o, votes: optionIds.includes(o.id) ? [...others, mine] : others };
    }),
  };
}

/** Pone la encuesta de un mensaje en las páginas del chat. */
export function applyPoll(old: MsgPages | undefined, id: number, poll: ChatPoll): MsgPages | undefined {
  if (!old?.pages) return old;
  return {
    ...old,
    pages: old.pages.map((page) => ({ ...page, data: page.data.map((m) => (m.id === id ? { ...m, poll } : m)) })),
  };
}
