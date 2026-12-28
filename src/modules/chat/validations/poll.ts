import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

export const POLL_MAX_OPTIONS = 12;

export const createPollSchema = (t: TFn) =>
  z.object({
    question: z.string().trim().min(1, t("chat.poll.validation.question_required")).max(255, t("chat.poll.validation.question_max")),
    options: z
      .array(z.object({ text: z.string().trim().max(100, t("chat.poll.validation.option_max")) }))
      .max(POLL_MAX_OPTIONS)
      .refine((list) => list.filter((o) => o.text).length >= 2, t("chat.poll.validation.options_min"))
      .refine((list) => {
        const texts = list.map((o) => o.text.toLowerCase()).filter(Boolean);
        return new Set(texts).size === texts.length;
      }, t("chat.poll.validation.options_distinct")),
    allows_multiple: z.boolean(),
  });

export type PollFormValues = z.infer<ReturnType<typeof createPollSchema>>;
