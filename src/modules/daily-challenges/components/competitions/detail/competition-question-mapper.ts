import { CreateDailyChallengeData, DailyChallengeResource } from "../../../types";
import { CompetitionQuestion, SaveCompetitionQuestionData } from "../../../types";
import { DailyChallengeFormValues } from "../../../validations";
import { toFormValues, toPayload } from "../../form/challenge-form-mapper";

/**
 * Competition questions reuse the daily challenge form: same fields, minus the
 * church, the status and the date picker (the round decides the date).
 */
export function toQuestionFormValues(question: CompetitionQuestion | undefined, roundDate: string): DailyChallengeFormValues {
  const resource = question
    ? ({ id: String(question.id), type: "daily_challenges", attributes: { ...question, is_global: true, church_id: null, challenge_date: question.round_date, status: "published" } } as unknown as DailyChallengeResource)
    : undefined;

  return toFormValues(resource, { date: roundDate, churchId: null, isSystem: true });
}

export function toQuestionPayload(values: DailyChallengeFormValues): Partial<SaveCompetitionQuestionData> {
  const payload: Partial<CreateDailyChallengeData> = { ...toPayload(values) };
  const roundDate = payload.challenge_date;
  delete payload.challenge_date;
  delete payload.church_id;
  delete payload.status;

  return { ...payload, round_date: roundDate } as Partial<SaveCompetitionQuestionData>;
}
