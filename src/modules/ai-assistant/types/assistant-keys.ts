export const assistantKeys = {
  all: ["ai-assistant"] as const,
  conversations: () => ["ai-assistant", "conversations"] as const,
  conversation: (id: string) => ["ai-assistant", "conversations", id] as const,
};
