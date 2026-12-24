import type { InfiniteData } from "@tanstack/react-query";
import type { ChatMessage } from "../types";
import type { ChatReaction, ChatReactionGroup } from "../types/reaction";

type MsgPages = InfiniteData<{ data: ChatMessage[] }>;

/** Las 6 reacciones rápidas, como en WhatsApp. */
export const QUICK_REACTIONS = ["❤️", "😂", "😮", "😢", "🙏", "👍"];

export function isMyReaction(reaction: ChatReaction, currentUserId: number): boolean {
  return reaction.type === "user" && reaction.id === currentUserId;
}

/** Agrupa por emoji, el más usado primero. */
export function groupReactions(reactions: ChatReaction[] = [], currentUserId: number): ChatReactionGroup[] {
  const groups = new Map<string, ChatReactionGroup>();
  for (const r of reactions) {
    const group = groups.get(r.emoji) ?? { emoji: r.emoji, count: 0, people: [], mine: false };
    group.count += 1;
    group.people.push(r);
    group.mine ||= isMyReaction(r, currentUserId);
    groups.set(r.emoji, group);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count);
}

export function myReaction(reactions: ChatReaction[] = [], currentUserId: number): string | null {
  return reactions.find((r) => isMyReaction(r, currentUserId))?.emoji ?? null;
}

/** La lista con la reacción propia puesta, cambiada o quitada (emoji null). */
export function withMyReaction(
  reactions: ChatReaction[] = [],
  me: { id: number; name: string },
  emoji: string | null,
): ChatReaction[] {
  const others = reactions.filter((r) => !(r.type === "user" && r.id === me.id));
  return emoji ? [...others, { emoji, type: "user", id: me.id, name: me.name }] : others;
}

/** Pone las reacciones de un mensaje en las páginas del chat. */
export function applyReactions(old: MsgPages | undefined, id: number, reactions: ChatReaction[]): MsgPages | undefined {
  if (!old?.pages) return old;
  return {
    ...old,
    pages: old.pages.map((page) => ({
      ...page,
      data: page.data.map((m) => (m.id === id ? { ...m, reactions } : m)),
    })),
  };
}
