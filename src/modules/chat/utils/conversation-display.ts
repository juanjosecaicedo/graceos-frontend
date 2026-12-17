import type { ChatMessage, Conversation } from "../types";

export function getConversationTitle(
  conv: Conversation | null,
  fallback: string,
): string {
  if (!conv) return fallback;
  if (conv.type === "subject") return conv.name || fallback;
  return conv.other_user?.name || conv.name || fallback;
}

export function isTeamChannel(conv: Conversation | null): boolean {
  return conv?.subject?.type === "team";
}

export function getSubjectMetaText(
  conv: Conversation | null,
  locale: string,
  formatPeople: (count: number) => string,
): string | null {
  if (!conv || conv.type !== "subject") return null;
  const meta = conv.subject?.meta;
  if (!meta) return null;

  const parts: string[] = [];
  if (meta.church_name) parts.push(meta.church_name);
  if (meta.starts_at) {
    const date = new Date(meta.starts_at);
    if (!Number.isNaN(date.getTime())) {
      parts.push(
        new Intl.DateTimeFormat(locale, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }).format(date),
      );
    }
  }
  if (typeof meta.people_count === "number") {
    parts.push(formatPeople(meta.people_count));
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function getMessageSenderKey(msg: ChatMessage): string {
  if (msg.type === "system") return `system:${msg.id}`;
  if (msg.sender_id !== null && msg.sender_id !== undefined) {
    return `user:${msg.sender_id}`;
  }
  if (msg.sender_member_id !== null && msg.sender_member_id !== undefined) {
    return `member:${msg.sender_member_id}`;
  }
  return `unknown:${msg.id}`;
}
