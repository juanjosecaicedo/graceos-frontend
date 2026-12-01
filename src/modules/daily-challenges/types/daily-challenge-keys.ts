import { CalendarFilters, DailyChallengeFilters, LeaderboardFilters } from "./payloads";

export const dailyChallengeKeys = {
  all: ["daily-challenges"] as const,
  lists: () => ["daily-challenges", "lists"] as const,
  list: (filters: DailyChallengeFilters) => ["daily-challenges", "lists", filters] as const,
  details: () => ["daily-challenges", "detail"] as const,
  detail: (id: string | number) => ["daily-challenges", "detail", id] as const,
  statistics: () => ["daily-challenges", "statistics"] as const,
  stats: (id: string | number) => ["daily-challenges", "statistics", id] as const,
  calendar: (filters: CalendarFilters) => ["daily-challenges", "calendar", filters] as const,
  leaderboard: (filters: LeaderboardFilters) => ["daily-challenges", "leaderboard", filters] as const,
  settings: () => ["daily-challenges", "settings"] as const,
  summary: (churchId?: number | string, period?: string) =>
    ["daily-challenges", "summary", churchId ?? "all", period ?? "month"] as const,
};
