"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import ChurchField from "@/components/forms/ChurchField";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { ChallengeAiFormValues } from "../../validations/ai";

/** Whether the questions are global (system users only) or for one church. */
export function AiPromptScope({ form, isSystem }: { form: UseFormReturn<ChallengeAiFormValues>; isSystem: boolean }) {
  const { t } = useTranslation();
  const isGlobal = useWatch({ control: form.control, name: "is_global" });

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {isSystem && (
        <Controller control={form.control} name="is_global" render={({ field }) => (
          <Field orientation="horizontal" className="rounded-lg border p-3">
            <FieldLabel htmlFor="ai_is_global">{t("daily_challenges.form.global_label")}</FieldLabel>
            <Switch id="ai_is_global" checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )} />
      )}
      {!isGlobal && (
        <ChurchField
          form={form}
          name="church_id"
          label={`${t("daily_challenges.form.church_label")} *`}
          placeholder={t("daily_challenges.form.church_placeholder")}
        />
      )}
    </div>
  );
}
