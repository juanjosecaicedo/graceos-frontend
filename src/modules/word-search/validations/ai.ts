import { z } from "zod";
import { TFn } from "./words";

export const AI_MAX_LEVELS = 20;

export const createWorldAiSchema = (t: TFn) =>
  z.object({
    topic: z.string().trim().min(3, t("word_search.ai.validation.topic_min")).max(200),
    count: z.number().int().min(1).max(AI_MAX_LEVELS),
    difficulty: z.enum(["auto", "easy", "medium", "hard", "expert"]),
    instructions: z.string().trim().max(1000),
  });

export type WorldAiFormValues = z.infer<ReturnType<typeof createWorldAiSchema>>;

export const createWorldAiSaveSchema = (t: TFn) =>
  z.object({
    title: z.string().trim().min(2, t("word_search.validation.title_required")).max(120),
    stars_required: z.number().int().min(0).max(100000),
  });

export type WorldAiSaveValues = z.infer<ReturnType<typeof createWorldAiSaveSchema>>;
