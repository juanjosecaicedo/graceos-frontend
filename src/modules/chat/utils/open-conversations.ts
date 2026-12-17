const openConversations = new Map<number, number>();

/**
 * Registra una conversación visible. El panel lateral y la página del chat
 * escuchan por separado: así ninguno avisa de un mensaje que ya se está viendo.
 */
export function registerOpenConversation(id: number): () => void {
  openConversations.set(id, (openConversations.get(id) ?? 0) + 1);

  return () => {
    const count = (openConversations.get(id) ?? 1) - 1;
    if (count > 0) openConversations.set(id, count);
    else openConversations.delete(id);
  };
}

export function isConversationOpen(id: number): boolean {
  return openConversations.has(id);
}
