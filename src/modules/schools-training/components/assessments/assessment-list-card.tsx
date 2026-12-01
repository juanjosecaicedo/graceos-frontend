"use client";

import Link from "next/link";
import { BarChart3, ClipboardList, Pencil, Trash2, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { CourseAssessmentResource } from "../../types";

interface Props {
  assessment: CourseAssessmentResource;
  baseHref: string;
  canEdit: boolean;
  canDelete: boolean;
  onDelete: (id: string) => void;
}

/** One evaluation: where it goes, its rules, how many took it, and its actions. */
export function AssessmentListCard({ assessment, baseHref, canEdit, canDelete, onDelete }: Props) {
  const { t } = useTranslation();
  const a = assessment.attributes;
  const Icon = a.is_final ? Trophy : ClipboardList;
  const facts = [
    t("schools.assessments.card.questions", { count: a.questions_count ?? 0 }),
    t("schools.assessments.card.passing", { score: a.passing_score }),
    t("schools.assessments.card.attempts", { count: a.max_attempts }),
    a.time_limit_minutes ? t("schools.assessments.card.minutes", { count: a.time_limit_minutes }) : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border/70 bg-card p-4">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted">
        <Icon className="size-5" />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {a.is_final ? t("schools.assessments.final_exam") : t("schools.assessments.lesson_quiz", { name: a.lesson_name ?? "" })}
          </span>
          <Badge variant={a.is_published ? "default" : "secondary"}>
            {a.is_published ? t("schools.assessments.published") : t("schools.assessments.draft")}
          </Badge>
          {a.is_required && <Badge variant="outline">{t("schools.assessments.required")}</Badge>}
        </div>
        <p className="truncate font-semibold">{a.title}</p>
        <p className="text-xs text-muted-foreground">{facts.join(" · ")}</p>
      </div>
      <div className="flex items-center gap-1">
        <Button asChild variant="outline" size="sm" className="gap-1.5">
          <Link href={`${baseHref}/${assessment.id}`}>
            <BarChart3 className="size-4" />
            {t("schools.assessments.card.results", { count: a.attempts_count ?? 0 })}
          </Link>
        </Button>
        {canEdit && (
          <Button asChild variant="ghost" size="icon" aria-label={t("common.edit")}>
            <Link href={`${baseHref}/${assessment.id}/edit`}><Pencil className="size-4" /></Link>
          </Button>
        )}
        {canDelete && (
          <Button variant="ghost" size="icon" aria-label={t("common.delete")} onClick={() => onDelete(assessment.id)}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        )}
      </div>
    </div>
  );
}
