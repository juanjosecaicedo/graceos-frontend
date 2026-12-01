import type { DailyVerseAssignmentFilters, DailyVerseCommentFilters } from "./index";

export const dailyVerseKeys = {
  all: ["daily-verses"] as const,
  assignments: () => ["daily-verses", "assignments"] as const,
  assignmentList: (filters: DailyVerseAssignmentFilters) =>
    ["daily-verses", "assignments", "list", filters] as const,
  assignmentDetail: (id: string | number) =>
    ["daily-verses", "assignments", "detail", String(id)] as const,
  members: (params: Record<string, unknown>) =>
    ["daily-verses", "members", params] as const,
  settings: () => ["daily-verses", "settings"] as const,
  globalStats: (params: Record<string, unknown>) =>
    ["daily-verses", "stats", "global", params] as const,
  verseStats: (id: string | number) =>
    ["daily-verses", "stats", "verse", String(id)] as const,
  comments: (id: string | number) =>
    ["daily-verses", "comments", String(id)] as const,
  commentList: (id: string | number, filters: DailyVerseCommentFilters) =>
    ["daily-verses", "comments", String(id), filters] as const,
  fallbacks: (filters: Record<string, unknown>) =>
    ["daily-verses", "fallbacks", filters] as const,
  fallbackDetail: (id: string | number) =>
    ["daily-verses", "fallbacks", "detail", String(id)] as const,
};

