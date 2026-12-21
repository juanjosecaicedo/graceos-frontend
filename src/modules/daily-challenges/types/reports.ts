import { DailyChallengeDifficulty, DailyChallengeStatus, LeaderboardPeriod } from "./models";

export interface CalendarQuestion {
  id: number;
  position: number;
  question: string;
  difficulty: DailyChallengeDifficulty;
  status: DailyChallengeStatus;
  is_global: boolean;
  church_id: number | null;
  answers_count: number;
}

export interface CalendarDay {
  date: string;
  is_today: boolean;
  is_past: boolean;
  questions: CalendarQuestion[];
}

export interface CalendarMeta {
  month: string;
  max_per_day: number;
  total_questions: number;
  published_questions: number;
  days_in_month: number;
  days_with_questions: number;
  days_without_questions: string[];
  answers_count: number;
  accuracy: number | null;
  participation_rate: number | null;
  active_members: number;
}

export interface CalendarResponse {
  data: CalendarDay[];
  meta: CalendarMeta;
}

export interface OptionStats {
  id: number;
  letter: string;
  text: string;
  is_correct: boolean;
  count: number;
  percentage: number;
}

export interface BlankStats {
  word: string;
  correct: number;
  percentage: number;
}

export interface DailyChallengeStats {
  id: number;
  answers_count: number;
  correct_count: number;
  accuracy: number | null;
  points_awarded: number;
  practice_answers_count: number;
  active_members: number;
  participation_rate: number | null;
  options: OptionStats[];
  blanks: BlankStats[];
}

export interface LeaderboardRow {
  rank: number;
  member_id: number;
  display_name: string;
  full_name: string;
  points: number;
  correct_count: number;
  answered_count: number;
  current_streak: number;
  visible: boolean;
}

export interface LeaderboardResponse {
  data: LeaderboardRow[];
  meta: { church_ids: number[] | null; period: LeaderboardPeriod; ranking_visible_to_members?: boolean };
}

export interface DailyChallengeSummary {
  date: string;
  enabled: boolean;
  active_members: number;
  today: {
    questions: number;
    participants: number;
    answers: number;
    participation_rate: number | null;
    accuracy: number | null;
  };
  streaks: { active: number; longest: number };
  trend: { date: string; participants: number }[];
  upcoming_days_without_questions: string[];
  top_period: LeaderboardPeriod;
  top_members: { rank: number; name: string; avatar_url?: string | null; points: number; current_streak: number }[];
  top_streaks: { rank: number; name: string; avatar_url?: string | null; best_streak: number; current_streak: number }[];
}
