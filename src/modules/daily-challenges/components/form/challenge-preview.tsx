"use client";

import { Control, useWatch } from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeFormValues, OPTION_LETTERS } from "../../validations";

interface Props {
  control: Control<DailyChallengeFormValues>;
  points: number;
}

/** How members will see the question in the app, before answering. */
export function ChallengePreview({ control, points }: Props) {
  const { t, locale } = useTranslation();
  const [question, options, difficulty, date] = useWatch({
    control,
    name: ["question", "options", "difficulty", "challenge_date"],
  });
  const dateLabel = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })
    : "";

  return (
    <Card className="lg:sticky lg:top-6">
      <CardHeader>
        <CardTitle className="text-base">{t("daily_challenges.preview.title")}</CardTitle>
        <CardDescription>{t("daily_challenges.preview.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-3xl border bg-muted/40 p-2.5">
          <div className="flex flex-col gap-3 rounded-2xl border bg-background p-4">
            <span className="text-xs capitalize text-muted-foreground">
              {dateLabel} · {t(`daily_challenges.difficulty.${difficulty}`)} · +{points} pts
            </span>
            <p className="text-lg font-bold leading-snug">
              {question || t("daily_challenges.preview.question_placeholder")}
            </p>
            {OPTION_LETTERS.map((letter, index) => (
              <div key={letter} className="flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-1.5 text-sm font-semibold">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs">{letter}</span>
                <span className="truncate">{options?.[index] || "—"}</span>
              </div>
            ))}
            <span className="flex h-11 items-center justify-center rounded-xl bg-muted text-sm font-bold text-muted-foreground">
              {t("daily_challenges.preview.choose_option")}
            </span>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{t("daily_challenges.preview.hidden_answer")}</p>
      </CardContent>
    </Card>
  );
}
