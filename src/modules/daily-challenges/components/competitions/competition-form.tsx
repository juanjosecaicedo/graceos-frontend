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
import { toCompetitionFormValues, toCompetitionPayload } from "./competition-form-mapper";
import { CompetitionGroupsField } from "./competition-groups-field";
import { CompetitionRulesFields } from "./competition-rules-fields";

interface Props {
  initialData?: GroupCompetitionResource;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: SaveGroupCompetitionData) => Promise<void>;
}

/** Create or edit a competition between the cells of a church. */
export function CompetitionForm({ initialData, isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { settings } = useDailyChallengeSettings();
  const churchIds = session?.user?.church_ids ?? [];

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

  const form = useForm<CompetitionFormValues>({
    resolver: zodResolver(createCompetitionSchema(t)),
    defaultValues,
  });

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(toCompetitionPayload(v)))}>
      <Card className="max-w-3xl">
        <CardContent className="flex flex-col gap-6">
          <CompetitionBasicFields form={form} isEdit={Boolean(initialData)} />
          <FieldSeparator />
          <CompetitionGroupsField form={form} />
          <FieldSeparator />
          <CompetitionRulesFields form={form} />
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>
              {initialData ? t("daily_challenges.competitions.form.submit_update") : t("daily_challenges.competitions.form.submit_create")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
