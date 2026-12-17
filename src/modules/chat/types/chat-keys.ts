export const chatKeys = {
  all: ["chat"] as const,
  contacts: (search?: string) => ["chat", "contacts", search ?? ""] as const,
  conversations: () => ["chat", "conversations"] as const,
  conversation: (id: number) => ["chat", "conversation", id] as const,
  people: (id: number) => ["chat", "people", id] as const,
  messages: (id: number) => ["chat", "messages", id] as const,
};
