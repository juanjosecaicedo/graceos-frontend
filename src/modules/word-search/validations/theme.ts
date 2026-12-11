import { z } from "zod";
import { TFn, createWordsSchema } from "./words";

export const createThemeSchema = (t: TFn) =>
  z.object({
    title: z.string().trim().min(2, t("word_search.validation.title_required")).max(120),
    reference: z.string().trim().max(120),
    hidden_message: z.string().trim().max(80),
    hidden_reference: z.string().trim().max(60),
    is_active: z.boolean(),
    words: createWordsSchema(t),
  });

export type ThemeFormValues = z.infer<ReturnType<typeof createThemeSchema>>;
