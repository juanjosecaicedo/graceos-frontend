import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

export const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

/** Most words a passage can hide (the API allows the same). */
export const MAX_PASSAGE_BLANKS = 12;

export const createDailyChallengeSchema = (t: TFn) =>
  z
    .object({
      is_global: z.boolean(),
      church_id: z.number().int().positive().nullable().optional(),
      challenge_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("daily_challenges.validation.date_required")),
      position: z.number().int().min(1).nullable(),
      type: z.enum(["choice", "passage"]),
      question: z.string().trim().max(300, t("daily_challenges.validation.question_max")),
      explanation: z.string().max(2000, t("daily_challenges.validation.explanation_max")),
      reference_book: z.string().nullable(),
      reference_chapter: z.number().int().min(1).max(150).nullable(),
      reference_verses: z
        .string()
        .max(30)
        .regex(/^[0-9,\-\s]*$/, t("daily_challenges.validation.verses_format")),
      difficulty: z.enum(["easy", "medium", "hard"]),
      status: z.enum(["draft", "published"]),
      correct_index: z.number().int().min(0).max(3),
      options: z.array(z.string().max(200)).length(4),
      passage_text: z.string().max(2000, t("daily_challenges.validation.passage_text_max")),
      passage_version: z.string().max(60),
      passage_blanks: z.array(z.number().int().min(0)),
      passage_distractors: z.array(z.string().trim().min(1).max(40)).max(8, t("daily_challenges.validation.distractors_max")),
    })
    .superRefine((v, ctx) => {
      if (v.type === "choice") {
        if (v.question.trim().length < 5) {
          ctx.addIssue({ code: "custom", path: ["question"], message: t("daily_challenges.validation.question_min") });
        }
        v.options.forEach((option, index) => {
          if (option.trim() === "") {
            ctx.addIssue({ code: "custom", path: ["options", index], message: t("daily_challenges.validation.option_required") });
          }
        });
        return;
      }
      if (v.passage_text.trim() === "") {
        ctx.addIssue({ code: "custom", path: ["passage_text"], message: t("daily_challenges.validation.passage_text_required") });
      }
      if (v.passage_blanks.length === 0 || v.passage_blanks.length > MAX_PASSAGE_BLANKS) {
        ctx.addIssue({
          code: "custom",
          path: ["passage_blanks"],
          message: t("daily_challenges.validation.passage_blanks_range", { max: MAX_PASSAGE_BLANKS }),
        });
      }
    })
    .refine((v) => v.is_global || (v.church_id !== null && v.church_id !== undefined), {
      path: ["church_id"],
      message: t("daily_challenges.validation.church_required"),
    })
    .refine((v) => !v.reference_book || v.reference_chapter !== null, {
      path: ["reference_chapter"],
      message: t("daily_challenges.validation.chapter_required"),
    });

export type DailyChallengeFormValues = z.infer<ReturnType<typeof createDailyChallengeSchema>>;
