import { z } from "zod";
import { TFn } from "./words";

export const createWorldSchema = (t: TFn) =>
  z.object({
    title: z.string().trim().min(2, t("word_search.validation.title_required")).max(120),
    description: z.string().trim().max(500),
    reference: z.string().trim().max(120),
    stars_required: z.number().int().min(0, t("word_search.validation.stars_min")).max(100000),
    status: z.enum(["draft", "published"]),
  });

export type WorldFormValues = z.infer<ReturnType<typeof createWorldSchema>>;
