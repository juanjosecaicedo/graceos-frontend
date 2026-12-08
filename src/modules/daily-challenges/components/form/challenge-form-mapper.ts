import { CreateDailyChallengeData, DailyChallengeResource } from "../../types";
import { DailyChallengeFormValues } from "../../validations";

const emptyToNull = (value: string) => (value.trim() === "" ? null : value.trim());

export function toFormValues(
  resource: DailyChallengeResource | undefined,
  defaults: { date: string; churchId: number | null; isSystem: boolean },
): DailyChallengeFormValues {
  const a = resource?.attributes;
  const options = a?.options ?? [];

  return {
    is_global: a ? a.is_global : defaults.isSystem && defaults.churchId === null,
    church_id: a ? a.church_id : defaults.churchId,
    challenge_date: a?.challenge_date ?? defaults.date,
    position: a?.position ?? null,
    type: a?.type ?? "choice",
    question: a?.question ?? "",
    explanation: a?.explanation ?? "",
    reference_book: a?.reference_book ?? null,
    reference_chapter: a?.reference_chapter ?? null,
    reference_verses: a?.reference_verses ?? "",
    difficulty: a?.difficulty ?? "easy",
    status: a?.status ?? "published",
    correct_index: Math.max(0, options.findIndex((o) => o.is_correct)),
    options: [0, 1, 2, 3].map((i) => options[i]?.text ?? ""),
    passage_text: a?.passage_text ?? "",
    passage_version: a?.passage_version ?? "",
    passage_blanks: a?.passage_blanks ?? [],
    passage_distractors: a?.passage_distractors ?? [],
  };
}

export function toPayload(values: DailyChallengeFormValues): CreateDailyChallengeData {
  const common = {
    church_id: values.is_global ? null : values.church_id ?? null,
    challenge_date: values.challenge_date,
    position: values.position,
    type: values.type,
    question: values.question.trim(),
    explanation: emptyToNull(values.explanation),
    reference_book: values.reference_book,
    reference_chapter: values.reference_book ? values.reference_chapter : null,
    reference_verses: values.reference_book ? emptyToNull(values.reference_verses) : null,
    difficulty: values.difficulty,
    status: values.status,
  };

  if (values.type === "passage") {
    return {
      ...common,
      passage_text: values.passage_text.trim(),
      passage_version: emptyToNull(values.passage_version),
      passage_blanks: values.passage_blanks,
      passage_distractors: values.passage_distractors,
    };
  }

  return {
    ...common,
    options: values.options.map((text, index) => ({
      text: text.trim(),
      is_correct: index === values.correct_index,
    })),
  };
}
