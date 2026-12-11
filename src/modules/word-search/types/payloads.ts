import type { GridCell, WordSearchDifficulty, WordSearchDirection, WordSearchWordInput, WordSearchWorldStatus } from "./models";

export interface WordSearchLevelData {
  title: string;
  reference?: string | null;
  difficulty: WordSearchDifficulty;
  seed?: number | null;
  hidden_message?: string | null;
  hidden_reference?: string | null;
  words: WordSearchWordInput[];
}

export interface CreateWordSearchLevelData extends WordSearchLevelData {
  world_id: number;
}

export interface WordSearchWorldData {
  title: string;
  description?: string | null;
  reference?: string | null;
  stars_required?: number;
  status?: WordSearchWorldStatus;
  levels?: (WordSearchLevelData & { source?: "manual" | "ai" })[];
}

export interface WordSearchThemeData {
  title: string;
  reference?: string | null;
  words: WordSearchWordInput[];
  hidden_message?: string | null;
  hidden_reference?: string | null;
  is_active?: boolean;
}

export interface WordSearchPlacement {
  row: number;
  col: number;
  direction: WordSearchDirection;
}

export interface WordSearchPreview {
  rows: string[];
  placements: Record<string, WordSearchPlacement>;
  hidden_cells: GridCell[];
  seed: number;
  size: number;
  free_cells: number;
}

export interface WordSearchSummary {
  worlds_published: number;
  worlds_draft: number;
  curated_levels: number;
  draft_levels: number;
  auto_levels: number;
  themes_active: number;
  themes_total: number;
  players: number;
  furthest_level: number;
  levels_ahead: number;
  suggested_stars_next_world: number;
  stars_average: Record<WordSearchDifficulty, number>;
}
