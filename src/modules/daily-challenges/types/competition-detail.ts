import { DailyChallengeDifficulty, DailyChallengeType } from "./models";
import { DailyChallengeOptionPayload } from "./payloads";

export interface CompetitionRepresentative {
  candidate_id: number;
  member_id: number;
  name: string;
  points: number;
  answered_today: boolean;
}

export interface CompetitionStanding {
  rank: number;
  unit_id: number;
  small_group_id?: number;
  name: string;
  leader_name?: string | null;
  members_count: number;
  total_points: number;
  score: number;
  answered_today: number;
  group_streak?: number;
  representatives: CompetitionRepresentative[] | null;
}

/** A unit (church or cell) with its application and vote totals. */
export interface CompetitionUnitVotes {
  id: number;
  name: string;
  members_count: number;
  candidates_count: number;
  voters_count: number;
  votes_count: number;
}

export interface CompetitionCandidate {
  id: number;
  member_id: number;
  name: string;
  avatar_url?: string | null;
  pitch: string | null;
  votes: number;
  points: number;
  status: "applied" | "elected" | "not_elected" | "removed";
  elected_rank: number | null;
  in_seats: boolean;
}

export interface CompetitionCandidatesResponse {
  data: {
    units: CompetitionUnitVotes[];
    unit_id: number | null;
    totals: { candidates: number; voters: number; votes: number; members: number };
    candidates: CompetitionCandidate[];
  };
}

/** A question of a competition round (only representatives answer it). */
export interface CompetitionQuestion {
  id: number;
  round_date: string;
  position: number;
  type: DailyChallengeType;
  question: string;
  options: DailyChallengeOptionPayload[];
  passage_text: string | null;
  passage_version: string | null;
  passage_blanks: number[];
  passage_distractors: string[];
  explanation: string | null;
  reference_book: string | null;
  reference_chapter: number | null;
  reference_verses: string | null;
  formatted_reference: string | null;
  difficulty: DailyChallengeDifficulty;
  answers_count: number;
}

export interface CompetitionRound {
  number: number;
  date: string;
  expected: number;
  questions: CompetitionQuestion[];
}

export interface CompetitionRoundsResponse {
  data: { rounds: CompetitionRound[]; total: number; expected: number };
}

export type SaveCompetitionQuestionData = Omit<CompetitionQuestion, "id" | "formatted_reference" | "answers_count" | "options"> & {
  options?: DailyChallengeOptionPayload[];
};
