export const chatKeys = {
  all: ["chat"] as const,
  contacts: (search?: string) => ["chat", "contacts", search ?? ""] as const,
  conversations: () => ["chat", "conversations"] as const,
  conversation: (id: number) => ["chat", "conversation", id] as const,
  people: (id: number) => ["chat", "people", id] as const,
  messages: (id: number) => ["chat", "messages", id] as const,
  mentionable: (id: number) => ["chat", "mentionable", id] as const,
  pins: (id: number) => ["chat", "pins", id] as const,
  stickers: () => ["chat", "stickers"] as const,
  memberProfile: (id: number, memberId: number) => ["chat", "member-profile", id, memberId] as const,
};
