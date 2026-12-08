import { BaseApi } from "@/lib/api/baseApi";
import type { AssistantConversationDetail, AssistantConversationSummary } from "../types";

/** The chat itself streams through useChat (/api/ai/assistant/chat); these are the history calls. */
class AssistantApi extends BaseApi {
  constructor() {
    super("/api");
  }

  listConversations(): Promise<{ data: AssistantConversationSummary[] }> {
    return this.request("/ai/assistant/conversations", { method: "GET" });
  }

  getConversation(id: string): Promise<{ data: AssistantConversationDetail }> {
    return this.request(`/ai/assistant/conversations/${id}`, { method: "GET" });
  }

  deleteConversation(id: string): Promise<{ message: string }> {
    return this.request(`/ai/assistant/conversations/${id}`, { method: "DELETE" });
  }
}

export const assistantApi = new AssistantApi();
