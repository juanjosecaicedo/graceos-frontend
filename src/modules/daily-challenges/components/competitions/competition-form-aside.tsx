"use client";

import { UseFormReturn, useWatch } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionFormValues } from "../../validations/competition";
import { CompetitionPushPreview } from "./competition-push-preview";

/** Side column of the form: the calendar of stages and how the push will look. */
export function CompetitionFormAside({ form, imageUrl }: { form: UseFormReturn<CompetitionFormValues>; imageUrl: string | null }) {
  const { t, locale } = useTranslation();
  const v = useWatch({ control: form.control }) as CompetitionFormValues;
  const day = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "long" }) : "…");
  const range = (a: string, b: string) => `${day(a)} – ${day(b)}`;

  const steps = [
    ...(v.has_representatives
      ? [
          { title: "applications", detail: range(v.applications_start_on, v.applications_end_on) },
          { title: "voting", detail: range(v.voting_start_on, v.voting_end_on) },
        ]
      : []),
    {
      title: "active",
      detail: `${range(v.starts_on, v.ends_on)} · ${v.has_representatives
        ? t("daily_challenges.competitions.form.per_day", { count: v.questions_per_day })
        : t("daily_challenges.competitions.form.daily_points")}`,
    },
  ];

  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-4">
      <Card>
        <CardHeader><CardTitle className="text-base">{t("daily_challenges.competitions.form.calendar")}</CardTitle></CardHeader>
        <CardContent>
          <ol className="flex flex-col gap-4 border-l pl-4">
            {steps.map((s) => (
              <li key={s.title} className="relative flex flex-col gap-0.5">
                <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-primary" aria-hidden />
                <span className="text-sm font-medium">{t(`daily_challenges.competitions.stage.${s.title}`)}</span>
                <span className="text-sm text-muted-foreground">{s.detail}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
      <CompetitionPushPreview values={v} imageUrl={imageUrl} />
    </aside>
  );
}
