"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import ChurchField from "@/components/forms/ChurchField";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeFormValues } from "../../validations";
import { PASSAGE_PERFECT_BONUS } from "./passage/passage-words";

interface Props {
  form: UseFormReturn<DailyChallengeFormValues>;
  isSystem: boolean;
  isEdit: boolean;
  maxPerDay: number;
  pointsFor: (difficulty: DailyChallengeFormValues["difficulty"]) => number;
  participationPoints: number;
}

export function ChallengeScheduleFields({ form, isSystem, isEdit, maxPerDay, pointsFor, participationPoints }: Props) {
  const { t } = useTranslation();
  const isGlobal = useWatch({ control: form.control, name: "is_global" });
  const difficulty = useWatch({ control: form.control, name: "difficulty" });
  const type = useWatch({ control: form.control, name: "type" });
  const hintKey = type === "passage" ? "daily_challenges.form.passage_points_hint" : "daily_challenges.form.points_hint";

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Controller control={form.control} name="challenge_date" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="challenge_date">{t("daily_challenges.form.date_label")} *</FieldLabel>
          <Input id="challenge_date" type="date" {...field} aria-invalid={fieldState.invalid} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller control={form.control} name="position" render={({ field }) => (
        <Field>
          <FieldLabel htmlFor="position">{t("daily_challenges.form.position_label")}</FieldLabel>
          <Input
            id="position" type="number" min={1} max={maxPerDay}
            value={field.value ?? ""} placeholder={t("daily_challenges.form.position_auto")}
            onChange={(e) => field.onChange(e.target.value === "" ? null : Number(e.target.value))}
          />
          <FieldDescription>{t("daily_challenges.form.position_hint", { max: maxPerDay })}</FieldDescription>
        </Field>
      )} />

      <div className="flex flex-col gap-2 xl:col-span-2">
        {isSystem && !isEdit && (
          <Controller control={form.control} name="is_global" render={({ field }) => (
            <Field orientation="horizontal" className="rounded-lg border p-3">
              <FieldLabel htmlFor="is_global">{t("daily_challenges.form.global_label")}</FieldLabel>
              <Switch id="is_global" checked={field.value} onCheckedChange={field.onChange} />
            </Field>
          )} />
        )}
        {!isGlobal && (
          <ChurchField
            form={form} name="church_id" disabled={isEdit}
            label={`${t("daily_challenges.form.church_label")} *`}
            placeholder={t("daily_challenges.form.church_placeholder")}
          />
        )}
      </div>

      <Controller control={form.control} name="difficulty" render={({ field }) => (
        <Field className="md:col-span-2">
          <FieldLabel>{t("daily_challenges.form.difficulty_label")}</FieldLabel>
          <ToggleGroup
            type="single" variant="outline" value={field.value}
            onValueChange={(v) => v && field.onChange(v)}
            aria-label={t("daily_challenges.form.difficulty_label")}
          >
            {(["easy", "medium", "hard"] as const).map((d) => (
              <ToggleGroupItem key={d} value={d} className="flex-1">{t(`daily_challenges.difficulty.${d}`)}</ToggleGroupItem>
            ))}
          </ToggleGroup>
          <FieldDescription>
            {t(hintKey, { points: pointsFor(difficulty), participation: participationPoints, bonus: PASSAGE_PERFECT_BONUS })}
          </FieldDescription>
        </Field>
      )} />

      <Controller control={form.control} name="status" render={({ field }) => (
        <Field orientation="horizontal" className="rounded-lg border p-3 md:col-span-2">
          <FieldLabel htmlFor="status">{t("daily_challenges.form.published_label")}</FieldLabel>
          <Switch
            id="status" checked={field.value === "published"}
            onCheckedChange={(v) => field.onChange(v ? "published" : "draft")}
          />
        </Field>
      )} />
    </div>
  );
}
