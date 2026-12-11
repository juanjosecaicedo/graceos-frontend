import type { AiGenerationResource } from "@/modules/ai/types";
import type { WordSearchDifficulty, WordSearchWordInput } from "./models";

export interface WordSearchAiInput {
  topic: string;
  count: number;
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

export interface WordSearchAiOutput {
  proposals: WordSearchAiProposal[];
  requested: number;
  first_number: number;
  discarded: number;
}

export type WordSearchAiGeneration = AiGenerationResource<WordSearchAiInput, WordSearchAiOutput>;
