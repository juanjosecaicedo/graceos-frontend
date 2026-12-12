import type { AiGenerationResource } from "@/modules/ai/types";
import type { WordSearchDifficulty, WordSearchWordInput } from "./models";

export interface WordSearchAiInput {
  topic: string;
  count: number;
  /** "auto" follows the curve by level number; otherwise every level gets it. */
  difficulty?: "auto" | WordSearchDifficulty;
  instructions?: string;
}

export interface WordSearchAiProposal {
  number: number;
  title: string;
  reference: string | null;
  difficulty: WordSearchDifficulty;
  seed: number;
  grid: string[];
  hidden_message: string | null;
  hidden_reference: string | null;
  words: WordSearchWordInput[];
}

export type WordSearchAiDiscardReason = "missing" | "too_few_words" | "invalid_words" | "grid" | "repeated" | "failed";

/** Grows while the world is written in parts; `chunks` holds the parts already finished. */
export interface WordSearchAiOutput {
  /** Stars the new world should ask for, from the levels before it. */
  suggested_stars_required: number;
  proposals: WordSearchAiProposal[];
  requested: number;
  first_number: number;
  discarded: number;
  discard_reasons: Partial<Record<WordSearchAiDiscardReason, number>>;
  /** Words left out because another level (saved or proposed) already uses them. */
  words_dropped: number;
  chunks_total: number;
  /** One theme per level, planned before the parts start (empty if planning failed). */
  outline?: { title: string; reference: string }[];
  chunks: Record<string, "done" | "failed"> | ("done" | "failed")[];
}

export type WordSearchAiGeneration = AiGenerationResource<WordSearchAiInput, WordSearchAiOutput>;
