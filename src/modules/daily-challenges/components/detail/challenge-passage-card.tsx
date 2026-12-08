"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeAttributes, DailyChallengeStats } from "../../types";
import { splitPassage } from "../form/passage/passage-words";

interface Props {
  challenge: DailyChallengeAttributes;
  stats?: DailyChallengeStats;
}

/** The passage with its hidden words marked, and how many members got each one right. */
export function ChallengePassageCard({ challenge, stats }: Props) {
  const { t } = useTranslation();
  const words = splitPassage(challenge.passage_text ?? "");
  const hidden = new Set(challenge.passage_blanks ?? []);
  const source = [challenge.formatted_reference, challenge.passage_version].filter(Boolean).join(" · ");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("daily_challenges.detail.passage_title")}</CardTitle>
        {source && <CardDescription>{source}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <p className="text-[15px] leading-7">
          {words.map((word, index) => (
            <span key={index}>
              {hidden.has(index)
                ? <mark className="rounded bg-primary/10 px-1 font-semibold text-primary">{word}</mark>
                : word}{" "}
            </span>
          ))}
        </p>
        {stats && stats.blanks.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-sm text-muted-foreground">
              {t("daily_challenges.detail.blanks_description", { count: stats.answers_count })}
            </span>
            {stats.blanks.map((blank, index) => (
              <div key={`${blank.word}-${index}`} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{blank.word}</span>
                  <span className="font-semibold tabular-nums">{blank.percentage}%</span>
                </div>
                <Progress value={blank.percentage} aria-label={`${blank.word} ${blank.percentage}%`} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
