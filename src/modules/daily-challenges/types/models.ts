import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export type DailyChallengeDifficulty = "easy" | "medium" | "hard";
export type DailyChallengeStatus = "draft" | "published";
export type DailyChallengeType = "choice" | "passage";
export type LeaderboardPeriod = "week" | "month" | "all";
export type PastMode = "practice" | "hidden";

export interface DailyChallengeOption {
  id: number;
  position: number;
  letter: string;
  text: string;
  is_correct: boolean;
}

export interface DailyChallengeAttributes {
  church_id: number | null;
  church_name?: string | null;
  is_global: boolean;
  challenge_date: string;
  position: number;
  type: DailyChallengeType;
  question: string;
  passage_text: string | null;
  passage_version: string | null;
  passage_blanks: number[] | null;
  passage_distractors: string[];
  explanation: string | null;
  reference_book: string | null;
  reference_chapter: number | null;
  reference_verses: string | null;
  formatted_reference: string | null;
  difficulty: DailyChallengeDifficulty;
  status: DailyChallengeStatus;
  answers_count: number | null;
  has_answers: boolean | null;
  options?: DailyChallengeOption[];
  created_at: string;
  updated_at: string;
}

export type DailyChallengeResource = ApiResource<DailyChallengeAttributes>;
export type DailyChallengesCollection = ApiCollection<
  DailyChallengeAttributes,
  ApiMeta<DailyChallengeResource>
>;
