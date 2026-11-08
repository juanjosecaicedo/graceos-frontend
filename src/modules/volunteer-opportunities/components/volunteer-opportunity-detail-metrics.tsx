"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock, Users, PieChart, UserCheck, Target, UserPlus, Sparkles, CheckCircle2 } from "lucide-react";
import { VolunteerOpportunityAttributes } from "../types";
import { formatDateTime, cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";

export function VolunteerOpportunityDetailMetrics({ attributes: a }: { attributes: VolunteerOpportunityAttributes }) {
  const { t } = useTranslation();
  const percentage = a.volunteers_needed > 0 ? Math.min(100, Math.round((a.enrolled_count / a.volunteers_needed) * 100)) : 0;

  return (
    <CardContent className="flex flex-col gap-6 pt-0">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 p-3 rounded-lg bg-muted/40 border border-border/50">
        <div className="flex items-center gap-2.5 text-sm">
          <div className="p-2 rounded-md bg-background border border-border/60 text-primary shrink-0"><Calendar className="size-4" /></div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs text-muted-foreground font-medium">{t("volunteering.opportunities.columns.dates")}</span>
            <span className="text-xs font-medium text-foreground truncate">{formatDateTime(a.start_date, "dd MMM yyyy")} – {formatDateTime(a.end_date, "dd MMM yyyy")}</span>
          </div>
        </div>
        {a.time_commitment && (
          <div className="flex items-center gap-2.5 text-sm">
            <div className="p-2 rounded-md bg-background border border-border/60 text-primary shrink-0"><Clock className="size-4" /></div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs text-muted-foreground font-medium">{t("volunteering.opportunities.form.time_commitment_label")}</span>
              <span className="text-xs font-medium text-foreground truncate">{a.time_commitment}</span>
            </div>
          </div>
        )}
        <div className="flex items-center gap-2.5 text-sm">
          <div className="p-2 rounded-md bg-background border border-border/60 text-primary shrink-0"><Users className="size-4" /></div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs text-muted-foreground font-medium">{t("volunteering.opportunities.columns.volunteers")}</span>
            <span className="text-xs font-medium text-foreground truncate">{a.enrolled_count} / {a.volunteers_needed} {t("volunteering.opportunities.detail.enrolled")}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4 rounded-xl bg-card border border-border/80 shadow-2xs">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2"><PieChart className="size-4 text-primary" /><h4 className="text-sm font-semibold text-foreground">{t("volunteering.opportunities.detail.progress_title")}</h4></div>
          <span className={cn("text-sm font-bold", a.is_full ? "text-emerald-600 dark:text-emerald-400" : "text-primary")}>{percentage}%</span>
        </div>
        <Progress value={percentage} className="h-2.5 bg-muted/80" indicatorClassName={cn(a.is_full ? "bg-emerald-500 dark:bg-emerald-400" : percentage >= 80 ? "bg-amber-500 dark:bg-amber-400" : "bg-primary")} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1">
          <div className="flex flex-col gap-0.5 p-2.5 rounded-lg bg-muted/30 border border-border/40"><span className="text-xs text-muted-foreground flex items-center gap-1"><UserCheck className="size-3.5 text-emerald-500 shrink-0" />{t("volunteering.opportunities.detail.enrolled")}</span><span className="text-lg font-bold text-foreground">{a.enrolled_count}</span></div>
          <div className="flex flex-col gap-0.5 p-2.5 rounded-lg bg-muted/30 border border-border/40"><span className="text-xs text-muted-foreground flex items-center gap-1"><Target className="size-3.5 text-primary shrink-0" />{t("volunteering.opportunities.detail.needed")}</span><span className="text-lg font-bold text-foreground">{a.volunteers_needed}</span></div>
          <div className="flex flex-col gap-0.5 p-2.5 rounded-lg bg-muted/30 border border-border/40"><span className="text-xs text-muted-foreground flex items-center gap-1"><UserPlus className="size-3.5 text-amber-500 shrink-0" />{t("volunteering.opportunities.detail.remaining")}</span><span className="text-lg font-bold text-foreground">{a.spots_remaining}</span></div>
          <div className="flex flex-col gap-0.5 p-2.5 rounded-lg bg-muted/30 border border-border/40"><span className="text-xs text-muted-foreground flex items-center gap-1"><PieChart className="size-3.5 text-indigo-500 shrink-0" />{t("volunteering.opportunities.detail.coverage")}</span><span className="text-lg font-bold text-foreground">{percentage}%</span></div>
        </div>
      </div>

      {a.required_skills && a.required_skills.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5"><Sparkles className="size-3.5 text-amber-500 shrink-0" /><p className="text-xs font-semibold text-foreground uppercase tracking-wider">{t("volunteering.opportunities.form.required_skills_label")}</p></div>
          <div className="flex flex-wrap gap-1.5">{a.required_skills.map((skill) => <Badge key={skill} variant="secondary" className="gap-1 px-2.5 py-1 text-xs font-normal"><CheckCircle2 className="size-3 text-primary/80 shrink-0" />{skill}</Badge>)}</div>
        </div>
      )}
    </CardContent>
  );
}

