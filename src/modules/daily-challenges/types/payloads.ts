import { DailyChallengeDifficulty, DailyChallengeStatus, LeaderboardPeriod } from "./models";

export interface DailyChallengeOptionPayload {
  text: string;
  is_correct: boolean;
}

export interface CreateDailyChallengeData {
  church_id: number | null;
  challenge_date: string;
  position?: number | null;
  question: string;
  explanation?: string | null;
  reference_book?: string | null;
  reference_chapter?: number | null;
  reference_verses?: string | null;
  difficulty: DailyChallengeDifficulty;
  status: DailyChallengeStatus;
  options: DailyChallengeOptionPayload[];
}

export type UpdateDailyChallengeData = Partial<Omit<CreateDailyChallengeData, "church_id">>;

export interface DailyChallengeFilters extends Record<string, unknown> {
  search?: string;
  month?: string;
  date?: string;
  church_id?: number | string;
  scope?: "global" | "church";
  status?: DailyChallengeStatus;
  difficulty?: DailyChallengeDifficulty;
  page?: number;
  per_page?: number;
}

export interface CalendarFilters extends Record<string, unknown> {
  month: string;
  church_id?: number | string;
}

export interface LeaderboardFilters extends Record<string, unknown> {
  period: LeaderboardPeriod;
  church_id?: number | string;
  limit?: number;
}

export interface DailyChallengeConfiguration extends Record<string, unknown> {
  daily_challenge_enabled: boolean;
  daily_challenge_max_per_day: number;
  daily_challenge_ranking_visible: boolean;
  daily_challenge_past_mode: "practice" | "hidden";
  daily_challenge_reminders_enabled: boolean;
  daily_challenge_reminder_time: string;
  daily_challenge_streak_reminder_time: string;
  daily_challenge_points_participation: number;
  daily_challenge_points_easy: number;
  daily_challenge_points_medium: number;
  daily_challenge_points_hard: number;
  daily_challenge_streak_bonus_points: number;
  daily_challenge_streak_bonus_every: number;
}
