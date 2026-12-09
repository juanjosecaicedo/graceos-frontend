import { GroupCompetitionFilters } from "./competitions";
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
  missions: () => ["daily-challenges", "missions"] as const,
  leagues: (week?: string) => ["daily-challenges", "leagues", week ?? "current"] as const,
  badges: () => ["daily-challenges", "badges"] as const,
  competitions: () => ["daily-challenges", "competitions"] as const,
  competitionList: (filters: GroupCompetitionFilters) => ["daily-challenges", "competitions", "list", filters] as const,
  competition: (id: string | number) => ["daily-challenges", "competitions", "detail", id] as const,
  competitionCandidates: (id: string | number, unitId?: number | null) =>
    ["daily-challenges", "competitions", "detail", id, "candidates", unitId ?? null] as const,
  competitionRounds: (id: string | number) => ["daily-challenges", "competitions", "detail", id, "rounds"] as const,
  friends: () => ["daily-challenges", "friends"] as const,
  friendList: (stage?: string) => ["daily-challenges", "friends", "list", stage ?? "all"] as const,
  friendReports: () => ["daily-challenges", "friends", "reports"] as const,
};
