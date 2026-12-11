import { z } from "zod";

export type TFn = (key: string, params?: Record<string, string | number>) => string;

export const MAX_WORDS = 15;
export const DIRECTIONS = ["E", "S", "SE", "NE", "W", "N", "NW", "SW"] as const;

/** Grid letters of a word: upper case, no accents (Ñ stays), letters only. Matches the API. */
export const normalizeWord = (text: string) =>
  text
    .normalize("NFD")
    .replace(/Ñ/g, "Ñ")
    .replace(/ñ/g, "ñ")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-ZÑ]/g, "");

/** One word of a level or theme, with its verse and an optional pinned position. */
export const createWordSchema = (t: TFn) =>
  z.object({
    display: z
      .string()
      .trim()
      .min(1, t("word_search.validation.word_required"))
      .max(40)
      .refine((v) => normalizeWord(v).length >= 3, t("word_search.validation.word_min")),
    reference: z.string().trim().max(60),
    verse_text: z.string().trim().max(300),
    pinned: z.boolean(),
    row: z.number().int().min(0).max(13).nullable(),
    col: z.number().int().min(0).max(13).nullable(),
    direction: z.enum(DIRECTIONS).nullable(),
  });

/** Words list rules that do not need the grid: count and no repeats. */
export const createWordsSchema = (t: TFn) =>
  z
    .array(createWordSchema(t))
    .min(3, t("word_search.validation.words_min"))
    .max(MAX_WORDS, t("word_search.validation.words_max", { max: MAX_WORDS }))
    .refine(
      (words) => new Set(words.map((w) => normalizeWord(w.display))).size === words.length,
      t("word_search.validation.words_repeated"),
    );

export type WordFormValues = z.infer<ReturnType<typeof createWordSchema>>;
