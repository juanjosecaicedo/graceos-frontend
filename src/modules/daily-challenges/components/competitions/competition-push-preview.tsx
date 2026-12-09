"use client";

import { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";

interface Props {
  values: CompetitionFormValues;
  imageUrl: string | null;
}

/** How the push with the promotional image reaches the members. */
export function CompetitionPushPreview({ values: v, imageUrl }: Props) {
  const { t, locale } = useTranslation();
  const preview = useMemo(() => (v.image ? URL.createObjectURL(v.image) : imageUrl), [v.image, imageUrl]);
  useEffect(() => () => { if (v.image && preview) URL.revokeObjectURL(preview); }, [v.image, preview]);

  const churches = v.scope === "churches";
  const others = churches ? Math.max(v.church_ids.length - 1, 0) : null;
  const until = v.applications_end_on
    ? new Date(`${v.applications_end_on}T12:00:00`).toLocaleDateString(locale, { weekday: "long", day: "numeric" })
    : "…";
  const name = v.name.trim() || t("daily_challenges.competitions.form.name_placeholder");
  const intro = churches
    ? t("daily_challenges.competitions.push.intro_churches", { count: others ?? 0 })
    : t("daily_challenges.competitions.push.intro_cells");
  const call = v.has_representatives
    ? t("daily_challenges.competitions.push.call_reps", { date: until })
    : t("daily_challenges.competitions.push.call_points");

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{t("daily_challenges.competitions.form.push_preview")}</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="overflow-hidden rounded-xl border bg-muted/40">
          <div className="flex flex-col gap-1 p-3">
            <span className="text-xs text-muted-foreground">{t("daily_challenges.competitions.push.app")}</span>
            <span className="text-sm font-semibold">{t("daily_challenges.competitions.push.title", { name })}</span>
            <span className="text-sm text-muted-foreground">{`${intro} ${call}`}</span>
          </div>
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="aspect-video w-full object-cover" />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {v.notify_members
            ? t(`daily_challenges.competitions.push.audience_${v.scope}`, { count: v.church_ids.length })
            : t("daily_challenges.competitions.form.notify_off")}
        </p>
      </CardContent>
    </Card>
  );
}
