"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTranslation } from "@/context/i18n-context";
import { useCompetitionQuestionMutations } from "../../../hooks/useCompetitionQuestionMutations";
import { CompetitionQuestion } from "../../../types";
import { createDailyChallengeSchema } from "../../../validations";
import { ChallengeAnswerFields } from "../../form/challenge-answer-fields";
import { ChallengeContentFields } from "../../form/challenge-content-fields";
import { ChallengeTypeField } from "../../form/challenge-type-field";
import { toQuestionFormValues, toQuestionPayload } from "./competition-question-mapper";

interface Props {
  competitionId: string;
  /** Round the new question goes into, or the question to edit. */
  target: { roundDate: string; roundNumber: number; question?: CompetitionQuestion } | null;
  onClose: () => void;
}

/** Create or edit one question of a competition round. */
export function CompetitionQuestionDialog({ competitionId, target, onClose }: Props) {
  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {target && <QuestionForm key={`${target.roundDate}-${target.question?.id ?? "new"}`} competitionId={competitionId} target={target} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function QuestionForm({ competitionId, target, onClose }: Props & { target: NonNullable<Props["target"]> }) {
  const { t } = useTranslation();
  const { create, update } = useCompetitionQuestionMutations(competitionId);
  const form = useForm({ resolver: zodResolver(createDailyChallengeSchema(t)), defaultValues: toQuestionFormValues(target.question, target.roundDate) });
  const type = useWatch({ control: form.control, name: "type" });
  const locked = (target.question?.answers_count ?? 0) > 0;
  const pending = create.isPending || update.isPending;

  const submit = form.handleSubmit(async (values) => {
    const payload = toQuestionPayload(values);
    if (target.question) await update.mutateAsync({ questionId: target.question.id, ...payload });
    else await create.mutateAsync(payload);
    onClose();
  });

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{t(`daily_challenges.competitions.rounds.${target.question ? "edit_title" : "add_title"}`)}</DialogTitle>
        <DialogDescription>{t("daily_challenges.competitions.rounds.round_label", { number: target.roundNumber })}</DialogDescription>
      </DialogHeader>
      <ChallengeTypeField form={form} locked={locked || Boolean(target.question)} />
      <Controller control={form.control} name="difficulty" render={({ field }) => (
        <Field>
          <FieldLabel>{t("daily_challenges.form.difficulty_label")}</FieldLabel>
          <ToggleGroup type="single" variant="outline" value={field.value} onValueChange={(v) => v && field.onChange(v)} aria-label={t("daily_challenges.form.difficulty_label")}>
            {(["easy", "medium", "hard"] as const).map((d) => (
              <ToggleGroupItem key={d} value={d} className="flex-1">{t(`daily_challenges.difficulty.${d}`)}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
      )} />
      <ChallengeContentFields form={form} />
      <FieldSeparator />
      <ChallengeAnswerFields form={form} isPassage={type === "passage"} locked={locked} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>{t("common.cancel")}</Button>
        <Button type="submit" disabled={pending}>{t("daily_challenges.competitions.rounds.save")}</Button>
      </DialogFooter>
    </form>
  );
}
