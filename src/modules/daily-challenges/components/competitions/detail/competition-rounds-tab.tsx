"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useCompetitionRounds } from "../../../hooks/useCompetitionDetailQueries";
import { useCompetitionQuestionMutations } from "../../../hooks/useCompetitionQuestionMutations";
import { CompetitionQuestion, GroupCompetitionResource } from "../../../types";
import { AiGeneratorDrawer } from "../../ai/ai-generator-drawer";
import { CompetitionQuestionDialog } from "./competition-question-dialog";
import { CompetitionRoundCard } from "./competition-round-card";

type Target = { roundDate: string; roundNumber: number; question?: CompetitionQuestion } | null;

/** Questions of every round: only the representatives see and answer them. */
export function CompetitionRoundsTab({ competition }: { competition: GroupCompetitionResource }) {
  const { t } = useTranslation();
  const { id, attributes: c } = competition;
  const { data, isLoading } = useCompetitionRounds(id);
  const { destroy } = useCompetitionQuestionMutations(id);
  const [target, setTarget] = useState<Target>(null);
  const canManage = c.can_manage && c.stage !== "finished";
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.competitions.rounds.${key}`, params);

  if (isLoading || !data) return <Skeleton className="h-72 w-full rounded-xl" />;

  const { rounds, total, expected } = data.data;
  const firstOpen = rounds.find((r) => r.questions.length < r.expected);

  return (
    <div className="flex flex-col gap-4">
      <Card className="py-4">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 px-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{k("heading")}</span>
            <span className="text-sm text-muted-foreground">
              {`${k("only_reps")} ${expected > total ? k("progress_missing", { done: total, total: expected, count: expected - total }) : k("progress_ready", { total })}`}
            </span>
          </div>
          {canManage && firstOpen && (
            <div className="flex flex-wrap gap-2">
              <AiGeneratorDrawer competition={{ id, startsOn: firstOpen.date }} label={k("ai")} />
              <Button onClick={() => setTarget({ roundDate: firstOpen.date, roundNumber: firstOpen.number })}>
                <Plus data-icon="inline-start" />{k("add_question")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rounds.map((round) => (
          <CompetitionRoundCard
            key={round.date} round={round} canManage={canManage}
            onAdd={() => setTarget({ roundDate: round.date, roundNumber: round.number })}
            onEdit={(question) => setTarget({ roundDate: round.date, roundNumber: round.number, question })}
            onDelete={(question) => destroy.mutate(question.id)}
          />
        ))}
      </div>
      <CompetitionQuestionDialog competitionId={id} target={target} onClose={() => setTarget(null)} />
    </div>
  );
}
