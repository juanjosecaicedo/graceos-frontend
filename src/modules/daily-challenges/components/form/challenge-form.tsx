"use client";

import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldSeparator } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { useDailyChallengeSettings } from "../../hooks/useDailyChallengeSettings";
import { CreateDailyChallengeData, DailyChallengeResource } from "../../types";
import { DailyChallengeFormValues, createDailyChallengeSchema } from "../../validations";
import { ChallengeContentFields } from "./challenge-content-fields";
import { toFormValues, toPayload } from "./challenge-form-mapper";
import { ChallengeOptionsField } from "./challenge-options-field";
import { ChallengePreview } from "./challenge-preview";
import { ChallengeScheduleFields } from "./challenge-schedule-fields";

interface Props {
  initialData?: DailyChallengeResource;
  defaultDate?: string;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: CreateDailyChallengeData) => Promise<void>;
}

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString("en-CA");
};

/** Create or edit one question of the daily challenge, with a live app preview. */
export function ChallengeForm({ initialData, defaultDate, isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { settings } = useDailyChallengeSettings();
  const isSystem = Boolean(session?.user?.is_system);
  const churchIds = session?.user?.church_ids ?? [];

  const defaultValues = useMemo(
    () => toFormValues(initialData, {
      date: defaultDate ?? tomorrow(),
      churchId: churchIds.length === 1 ? Number(churchIds[0]) : null,
      isSystem,
    }),
    // Only on first render: later changes come from the user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialData?.id],
  );

  const form = useForm<DailyChallengeFormValues>({
    resolver: zodResolver(createDailyChallengeSchema(t)),
    defaultValues,
  });
  const difficulty = useWatch({ control: form.control, name: "difficulty" });
  const pointsFor = (d: DailyChallengeFormValues["difficulty"]) => settings[`daily_challenge_points_${d}`];

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(toPayload(v)))} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card>
        <CardContent className="flex flex-col gap-6">
          <ChallengeScheduleFields
            form={form} isSystem={isSystem} isEdit={Boolean(initialData)}
            maxPerDay={settings.daily_challenge_max_per_day}
            pointsFor={pointsFor} participationPoints={settings.daily_challenge_points_participation}
          />
          <FieldSeparator />
          <ChallengeContentFields form={form} />
          <FieldSeparator />
          <ChallengeOptionsField form={form} correctLocked={Boolean(initialData?.attributes.has_answers)} />
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>
              {initialData ? t("daily_challenges.form.submit_update") : t("daily_challenges.form.submit_create")}
            </Button>
          </div>
        </CardContent>
      </Card>
      <ChallengePreview control={form.control} points={pointsFor(difficulty)} />
    </form>
  );
}
