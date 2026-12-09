"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { CompetitionQuestion, CompetitionRound } from "../../../types";
import { formatDay } from "../competition-dates";

interface Props {
  round: CompetitionRound;
  canManage: boolean;
  onAdd: () => void;
  onEdit: (question: CompetitionQuestion) => void;
  onDelete: (question: CompetitionQuestion) => void;
}

/** One day of the competition: filled slots, the difficulty mix and its questions. */
export function CompetitionRoundCard({ round, canManage, onAdd, onEdit, onDelete }: Props) {
  const { t, locale } = useTranslation();
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.competitions.rounds.${key}`, params);
  const count = round.questions.length;
  const full = count >= round.expected;
  const mix = (["easy", "medium", "hard"] as const)
    .map((d) => [d, round.questions.filter((q) => q.type !== "passage" && q.difficulty === d).length] as const)
    .filter(([, n]) => n > 0)
    .map(([d, n]) => k(`mix_${d}`, { count: n }));
  const passages = round.questions.filter((q) => q.type === "passage").length;
  if (passages) mix.push(k("mix_passage", { count: passages }));

  return (
    <Card className="py-4">
      <CardContent className="flex flex-col gap-3 px-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium">{k("title", { number: round.number, date: formatDay(round.date, locale, { weekday: "short", day: "numeric", month: "short" }) })}</span>
          <Badge variant="outline" className={cn("rounded-full border-transparent", full ? "bg-green-100 text-green-900 dark:bg-green-500/15 dark:text-green-300" : "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300")}>
            {full ? k("ready") : k("missing", { count: round.expected - count })}
          </Badge>
        </div>
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: round.expected }, (_, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < count ? "bg-primary" : "bg-muted")} />)}
        </div>
        <span className="text-xs text-muted-foreground">{mix.length ? mix.join(" · ") : k("empty")}</span>
        <ul className="flex flex-col divide-y">
          {round.questions.map((q) => (
            <li key={q.id} className="flex items-center gap-2 py-1.5 text-sm">
              <span className="w-5 shrink-0 tabular-nums text-muted-foreground">{q.position}</span>
              <span className="min-w-0 flex-1 truncate">{q.type === "passage" ? q.formatted_reference ?? k("passage") : q.question}</span>
              {canManage && (
                <>
                  <Button variant="ghost" size="icon" className="size-7" onClick={() => onEdit(q)} aria-label={k("edit_aria")}><Pencil /></Button>
                  <Button variant="ghost" size="icon" className="size-7" disabled={q.answers_count > 0} onClick={() => onDelete(q)} aria-label={k("delete_aria")}><Trash2 /></Button>
                </>
              )}
            </li>
          ))}
        </ul>
        {canManage && !full && (
          <Button variant="outline" size="sm" className="self-start" onClick={onAdd}><Plus data-icon="inline-start" />{k("add")}</Button>
        )}
      </CardContent>
    </Card>
  );
}
