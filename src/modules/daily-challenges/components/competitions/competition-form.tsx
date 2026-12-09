"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldSeparator } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { useDailyChallengeSettings } from "../../hooks/useDailyChallengeSettings";
import { GroupCompetitionResource, SaveGroupCompetitionData } from "../../types";
import { CompetitionFormValues, createCompetitionSchema } from "../../validations/competition";
import { CompetitionBasicFields } from "./competition-basic-fields";
import { CompetitionFormAside } from "./competition-form-aside";
import { toCompetitionFormValues, toCompetitionPayload } from "./competition-form-mapper";
import { CompetitionImageField } from "./competition-image-field";
import { CompetitionRepresentativesFields } from "./competition-representatives-fields";
import { CompetitionRulesFields } from "./competition-rules-fields";
import { CompetitionScheduleFields } from "./competition-schedule-fields";
import { CompetitionScopeFields } from "./competition-scope-fields";

interface Props {
  initialData?: GroupCompetitionResource;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: SaveGroupCompetitionData, image: File | null) => Promise<void>;
}

/** Create or edit a competition between cells or between churches. New ones are saved as drafts. */
export function CompetitionForm({ initialData, isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { settings } = useDailyChallengeSettings();
  const churchIds = session?.user?.church_ids ?? [];
  const locked = (initialData?.attributes.candidates_count ?? 0) > 0;
  const imageUrl = initialData?.attributes.image_url ?? null;

  const defaultValues = useMemo(
    () => toCompetitionFormValues(initialData, {
      churchId: churchIds.length === 1 ? Number(churchIds[0]) : null,
      quorum: settings.daily_challenge_group_quorum,
      scoring: settings.daily_challenge_group_scoring,
    }),
    // Only on first render: later changes come from the user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialData?.id],
  );

  const form = useForm<CompetitionFormValues>({ resolver: zodResolver(createCompetitionSchema(t)), defaultValues });
  const submitLabel = initialData ? "submit_update" : "submit_create";

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(toCompetitionPayload(v), v.image))} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card>
        <CardContent className="flex flex-col gap-6">
          <CompetitionScopeFields form={form} isSystem={Boolean(session?.user?.is_system)} locked={locked} />
          <FieldSeparator />
          <CompetitionBasicFields form={form} />
          <CompetitionImageField form={form} currentUrl={imageUrl} />
          <FieldSeparator />
          <CompetitionRepresentativesFields form={form} locked={locked} />
          <CompetitionScheduleFields form={form} />
          <FieldSeparator />
          <CompetitionRulesFields form={form} />
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>{t(`daily_challenges.competitions.form.${submitLabel}`)}</Button>
          </div>
        </CardContent>
      </Card>
      <CompetitionFormAside form={form} imageUrl={imageUrl} />
    </form>
  );
}
