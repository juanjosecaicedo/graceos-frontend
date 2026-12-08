"use client";

import { UseFormReturn } from "react-hook-form";
import { DailyChallengeFormValues } from "../../validations";
import { ChallengeOptionsField } from "./challenge-options-field";
import { PassageBlanksField } from "./passage/passage-blanks-field";
import { PassageDistractorsField } from "./passage/passage-distractors-field";
import { PassageTextFields } from "./passage/passage-text-fields";

interface Props {
  form: UseFormReturn<DailyChallengeFormValues>;
  isPassage: boolean;
  /** Members already answered: what decides the points can no longer change. */
  locked: boolean;
}

/** The four options of a multiple-choice question, or the passage with its hidden words. */
export function ChallengeAnswerFields({ form, isPassage, locked }: Props) {
  if (!isPassage) return <ChallengeOptionsField form={form} correctLocked={locked} />;

  return (
    <div className="flex flex-col gap-6">
      <PassageTextFields form={form} locked={locked} />
      <PassageBlanksField form={form} locked={locked} />
      <PassageDistractorsField form={form} />
    </div>
  );
}
