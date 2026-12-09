import { DailyChallengeDifficulty, DailyChallengeStatus, DailyChallengeType, LeaderboardPeriod } from "./models";

export interface DailyChallengeOptionPayload {
  text: string;
  is_correct: boolean;
}

export interface CreateDailyChallengeData {
  church_id: number | null;
  challenge_date: string;
  position?: number | null;
  type: DailyChallengeType;
  question: string;
  explanation?: string | null;
  reference_book?: string | null;
  reference_chapter?: number | null;
  reference_verses?: string | null;
  difficulty: DailyChallengeDifficulty;
  status: DailyChallengeStatus;
  options?: DailyChallengeOptionPayload[];
  passage_text?: string;
  passage_version?: string | null;
  passage_blanks?: number[];
  passage_distractors?: string[];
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
  daily_challenge_freezes_enabled: boolean;
  daily_challenge_freezes_max: number;
  daily_challenge_freeze_every: number;
  daily_challenge_freeze_overflow_points: number;
  daily_challenge_rest_days_keep_streak: boolean;
  daily_challenge_streak_milestones: string;
  daily_challenge_missions_enabled: boolean;
  daily_challenge_missions_daily: number;
  daily_challenge_missions_weekly: number;
  daily_challenge_missions_chest_points: number;
  daily_challenge_leagues_enabled: boolean;
  daily_challenge_league_scope: "church" | "global";
  daily_challenge_league_group_size: number;
  daily_challenge_league_promote: number;
  daily_challenge_league_demote: number;
  daily_challenge_league_divisions: string;
  daily_challenge_groups_enabled: boolean;
  daily_challenge_group_quorum: number;
  daily_challenge_group_scoring: "average" | "total";
  daily_challenge_friends_enabled: boolean;
  daily_challenge_friends_network: boolean;
  daily_challenge_friends_approval: boolean;
  daily_challenge_friends_max_created: number;
  daily_challenge_friends_max_joined: number;
  daily_challenge_friends_min_days: number;
  daily_challenge_friends_max_days: number;
  daily_challenge_friends_team_max: number;
  daily_challenge_friends_bonus: number;
}
