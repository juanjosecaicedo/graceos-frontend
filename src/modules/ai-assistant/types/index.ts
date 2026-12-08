import type { UIMessage } from "ai";

export * from "./assistant-keys";

/** One row of the history panel, as returned by Laravel. */
export interface AssistantConversationSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface AssistantConversationDetail {
  id: string;
  title: string;
  /** Already in the useChat UI message shape. */
  messages: UIMessage[];
}

/** Names of the assistant's data tools, as defined in graceos-api (app/Ai/Tools). */
export const ASSISTANT_TOOLS = [
  "list_churches",
  "member_stats",
  "member_list",
  "attendance_stats",
  "event_summary",
  "course_stats",
  "finance_summary",
  "daily_challenge_stats",
] as const;

export type AssistantToolName = (typeof ASSISTANT_TOOLS)[number];
