import { AiGenerationResource } from "@/modules/ai/types";
import { DailyChallengeDifficulty, DailyChallengeType } from "./models";
import { DailyChallengeOptionPayload } from "./payloads";

export type ChallengeAiDifficulty = DailyChallengeDifficulty | "mixed";

/** What the AI writes: one type of question, or both. */
export type ChallengeAiType = DailyChallengeType | "mixed";

export interface ChallengeAiInput {
  church_id: number | null;
  topic: string;
  count: number;
  difficulty: ChallengeAiDifficulty;
  /** Multiple-choice questions, passages to complete, or `mixed`: half of each, alternating day by day. */
  type: ChallengeAiType;
  start_date: string;
  /** Fill the rounds of this competition instead of the daily challenge. */
  competition_id?: number;
}

/** A question written by the AI, already placed on a free day and position. Not saved yet. */
export interface ChallengeProposal {
  church_id: number | null;
  challenge_date: string;
  position: number;
  /** Set when the proposal fills a competition round. */
  competition_id?: number;
  round_date?: string;
  /** Missing on proposals made before passages existed: multiple choice. */
  type?: DailyChallengeType;
  question: string;
  explanation: string | null;
  reference_book: string | null;
  reference_chapter: number | null;
  reference_verses: string | null;
  difficulty: DailyChallengeDifficulty;
  options?: DailyChallengeOptionPayload[];
  passage_text?: string;
  passage_version?: string | null;
  passage_blanks?: number[];
  passage_distractors?: string[];
}

export interface ChallengeAiOutput {
  proposals: ChallengeProposal[];
  requested: number;
  free_slots: number;
  discarded: number;
  /** Proposals dropped because they repeat a question already in the database. */
  duplicates?: number;
  /** How many existing questions they were compared with. */
  existing_checked?: number;
}

export type ChallengeAiGeneration = AiGenerationResource<ChallengeAiInput, ChallengeAiOutput>;
