import { WordSearchDifficulty, WordSearchLevelData, WordSearchLevelResource, WordSearchWordInput } from "../../types";
import { LevelFormValues, WordFormValues } from "../../validations";
import { emptyWord } from "../shared/words-field";

/** The difficulty the game's curve gives a level number: 1–20, 21–60, 61–120, 121+. */
export const difficultyForNumber = (n: number): WordSearchDifficulty =>
  n <= 20 ? "easy" : n <= 60 ? "medium" : n <= 120 ? "hard" : "expert";

export const GRID_SIZE: Record<WordSearchDifficulty, number> = { easy: 8, medium: 10, hard: 12, expert: 14 };

export const toWordValues = (words: WordSearchWordInput[] = [], pinnedOnly = true): WordFormValues[] =>
  words.map((w) => {
    const pinned = Boolean((w as { pinned?: boolean }).pinned) || !pinnedOnly;
    return {
      display: w.display,
      reference: w.reference ?? "",
      verse_text: w.verse_text ?? "",
      pinned: pinnedOnly ? pinned : false,
      row: pinned ? w.row ?? null : null,
      col: pinned ? w.col ?? null : null,
      direction: pinned ? w.direction ?? null : null,
    };
  });

export const toWordPayload = (words: WordFormValues[]): WordSearchWordInput[] =>
  words.map(({ display, reference, verse_text, pinned, row, col, direction }) => ({
    display,
    reference: reference || null,
    verse_text: verse_text || null,
    ...(pinned && row !== null && col !== null && direction ? { row, col, direction } : {}),
  }));

export function toFormValues(level?: WordSearchLevelResource, suggested: WordSearchDifficulty = "easy"): LevelFormValues {
  const a = level?.attributes;
  return {
    title: a?.title ?? "",
    reference: a?.reference ?? "",
    difficulty: a?.difficulty ?? suggested,
    seed: a?.seed ?? null,
    hidden_message: a?.hidden_message ?? "",
    hidden_reference: a?.hidden_reference ?? "",
    words: a?.words ? toWordValues(a.words) : [emptyWord(), emptyWord(), emptyWord()],
  };
}

export const toPayload = (v: LevelFormValues): WordSearchLevelData => ({
  title: v.title,
  reference: v.reference || null,
  difficulty: v.difficulty,
  seed: v.seed,
  hidden_message: v.hidden_message || null,
  hidden_reference: v.hidden_reference || null,
  words: toWordPayload(v.words),
});
