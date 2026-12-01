import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;
export const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

const questionSchema = (t: TFn) =>
  z.object({
    prompt: z.string().trim().min(3, t("schools.assessments.validation.prompt_required")).max(500),
    explanation: z.string().max(2000),
    points: z.number().int().min(1).max(20),
    correct_index: z.number().int().min(0),
    options: z
      .array(z.object({ text: z.string().trim().min(1, t("schools.assessments.validation.option_required")).max(300) }))
      .min(MIN_OPTIONS, t("schools.assessments.validation.options_min", { min: MIN_OPTIONS }))
      .max(MAX_OPTIONS),
  }).refine((q) => q.correct_index < q.options.length, {
    path: ["correct_index"],
    message: t("schools.assessments.validation.correct_required"),
  });

export const createAssessmentSchema = (t: TFn) =>
  z.object({
    course_lesson_id: z.number().int().positive().nullable(),
    title: z.string().trim().min(3, t("schools.assessments.validation.title_required")).max(200),
    description: z.string().max(2000),
    passing_score: z.number().int().min(1, t("schools.assessments.validation.passing_range")).max(100, t("schools.assessments.validation.passing_range")),
    max_attempts: z.number().int().min(1).max(10),
    time_limit_minutes: z.number().int().min(1).max(600).nullable(),
    shuffle_questions: z.boolean(),
    shuffle_options: z.boolean(),
    answers_visibility: z.enum(["never", "after_submit", "after_pass"]),
    is_required: z.boolean(),
    is_published: z.boolean(),
    questions: z.array(questionSchema(t)).min(1, t("schools.assessments.validation.questions_min")).max(100),
  });

export type AssessmentFormValues = z.infer<ReturnType<typeof createAssessmentSchema>>;
export type AssessmentQuestionValues = AssessmentFormValues["questions"][number];

export const emptyQuestion = (): AssessmentQuestionValues => ({
  prompt: "",
  explanation: "",
  points: 1,
  correct_index: 0,
  options: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }],
});
