import type { ApiResource } from "@/types/Api";

export type WordSearchDifficulty = "easy" | "medium" | "hard" | "expert";
export type WordSearchDirection = "E" | "S" | "SE" | "NE" | "W" | "N" | "NW" | "SW";
export type WordSearchWorldStatus = "draft" | "published";
export type WordSearchLevelSource = "manual" | "ai" | "auto";
export type GridCell = [number, number];

export interface WordSearchWordInput {
  display: string;
  reference?: string | null;
  verse_text?: string | null;
  row?: number | null;
  col?: number | null;
  direction?: WordSearchDirection | null;
}

export interface WordSearchWord extends WordSearchWordInput {
  id: number;
  word: string;
  row: number;
  col: number;
  direction: WordSearchDirection;
  pinned: boolean;
}

export interface WordSearchLevelAttributes {
  world_id: number | null;
  world_title?: string | null;
  position: number;
  number: number | null;
  title: string;
  reference: string | null;
  difficulty: WordSearchDifficulty;
  size: number;
  grid: string[];
  seed: number;
  hidden_message: string | null;
  hidden_reference: string | null;
  hidden_cells: GridCell[];
  source: WordSearchLevelSource;
  auto_index: number | null;
  words_count: number | null;
  words?: WordSearchWord[];
  created_at: string;
  updated_at: string;
}

export interface WordSearchWorldAttributes {
  position: number;
  title: string;
  description: string | null;
  reference: string | null;
  stars_required: number;
  /** Stars the levels before it suggest asking for (average stars by difficulty). */
  suggested_stars_required: number;
  status: WordSearchWorldStatus;
  levels_count: number | null;
  players_count: number | null;
  first_number: number | null;
  last_number: number | null;
  levels?: WordSearchLevelResource[];
  created_at: string;
  updated_at: string;
}

export interface WordSearchThemeAttributes {
  title: string;
  reference: string | null;
  words: WordSearchWordInput[];
  hidden_message: string | null;
  hidden_reference: string | null;
  is_active: boolean;
  levels_count: number | null;
  created_at: string;
  updated_at: string;
}

export type WordSearchLevelResource = ApiResource<WordSearchLevelAttributes>;
export type WordSearchWorldResource = ApiResource<WordSearchWorldAttributes>;
export type WordSearchThemeResource = ApiResource<WordSearchThemeAttributes>;
