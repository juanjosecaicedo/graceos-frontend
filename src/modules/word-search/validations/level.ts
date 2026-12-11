import { z } from "zod";
import { TFn, createWordsSchema } from "./words";

export const DIFFICULTIES = ["easy", "medium", "hard", "expert"] as const;

export const createLevelSchema = (t: TFn) =>
  z.object({
    title: z.string().trim().min(2, t("word_search.validation.title_required")).max(120),
    reference: z.string().trim().max(120),
    difficulty: z.enum(DIFFICULTIES),
    seed: z.number().int().positive().nullable(),
    hidden_message: z.string().trim().max(80),
    hidden_reference: z.string().trim().max(60),
    words: createWordsSchema(t),
  });

export type LevelFormValues = z.infer<ReturnType<typeof createLevelSchema>>;
