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
    question: a?.question ?? "",
    explanation: a?.explanation ?? "",
    reference_book: a?.reference_book ?? null,
    reference_chapter: a?.reference_chapter ?? null,
    reference_verses: a?.reference_verses ?? "",
    difficulty: a?.difficulty ?? "easy",
    status: a?.status ?? "published",
    correct_index: Math.max(0, options.findIndex((o) => o.is_correct)),
    options: [0, 1, 2, 3].map((i) => options[i]?.text ?? ""),
  };
}

export function toPayload(values: DailyChallengeFormValues): CreateDailyChallengeData {
  return {
    church_id: values.is_global ? null : values.church_id ?? null,
    challenge_date: values.challenge_date,
    position: values.position,
    question: values.question.trim(),
    explanation: emptyToNull(values.explanation),
    reference_book: values.reference_book,
    reference_chapter: values.reference_book ? values.reference_chapter : null,
    reference_verses: values.reference_book ? emptyToNull(values.reference_verses) : null,
    difficulty: values.difficulty,
    status: values.status,
    options: values.options.map((text, index) => ({
      text: text.trim(),
      is_correct: index === values.correct_index,
    })),
  };
}
