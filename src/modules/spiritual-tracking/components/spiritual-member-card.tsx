"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import UserAvatar from "@/components/user-avatar";
import { BookOpenCheck, Calendar, ChurchIcon, Droplets, Flame, Star, Trophy, UserCheck, Users } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import type { SpiritualBreakdown, SpiritualTrackingResource } from "../types";
import { getSpiritualScoreLevel, SPIRITUAL_BREAKDOWN_MAX, SPIRITUAL_MAX_SCORE } from "../utils/score-levels";

const breakdownItems: { key: keyof SpiritualBreakdown; labelKey: string; icon: React.ReactNode }[] = [
  { key: "event_attendance", labelKey: "spiritual_tracking_page.breakdown.event_attendance", icon: <Star className="size-3 shrink-0" /> },
  { key: "service_attendance", labelKey: "spiritual_tracking_page.breakdown.service_attendance", icon: <ChurchIcon className="size-3 shrink-0" /> },
  { key: "seniority", labelKey: "spiritual_tracking_page.breakdown.seniority", icon: <Calendar className="size-3 shrink-0" /> },
  { key: "team", labelKey: "spiritual_tracking_page.breakdown.team", icon: <Users className="size-3 shrink-0" /> },
  { key: "pastor", labelKey: "spiritual_tracking_page.breakdown.pastor", icon: <UserCheck className="size-3 shrink-0" /> },
  { key: "church_responsible", labelKey: "spiritual_tracking_page.breakdown.church_responsible", icon: <Trophy className="size-3 shrink-0" /> },
  { key: "baptized", labelKey: "spiritual_tracking_page.breakdown.baptized", icon: <Droplets className="size-3 shrink-0" /> },
  { key: "daily_challenge", labelKey: "spiritual_tracking_page.breakdown.daily_challenge", icon: <BookOpenCheck className="size-3 shrink-0" /> },
];

export function SpiritualMemberCard({ member, rank }: { member: SpiritualTrackingResource; rank: number }) {
  const { t } = useTranslation();
  const { attributes } = member;
  const level = getSpiritualScoreLevel(attributes.spiritual_score, t);
  const scorePercent = Math.min((attributes.spiritual_score / SPIRITUAL_MAX_SCORE) * 100, 100);
  const rankBorderColor = rank === 1 ? "border-l-amber-500" : rank === 2 ? "border-l-slate-400" : rank === 3 ? "border-l-orange-500" : "border-l-transparent";

  return (
    <Card className={cn("transition-all duration-200 border-l-4 hover:shadow-md", rankBorderColor)}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3.5">
          <div className={cn("shrink-0 size-8 rounded-full flex items-center justify-center text-xs font-bold border", rank === 1 ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700" : rank === 2 ? "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700" : rank === 3 ? "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-700" : "bg-muted text-muted-foreground border-border/50")}>
            {rank <= 3 ? <Trophy className="size-4" /> : rank}
          </div>
          <UserAvatar name={attributes.full_name} color={attributes.color ?? undefined} avatar={attributes.avatar_url ?? undefined} className="size-9 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <h3 className="font-semibold text-sm text-foreground truncate">{attributes.full_name}</h3>
                {attributes.is_pastor && <Badge variant="outline" className="text-xs text-purple-700 border-purple-300 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800">{t("spiritual_tracking_page.member_card.pastor")}</Badge>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Badge variant="outline" className={cn("text-xs font-medium", level.colorClass)}>{level.label}</Badge>
                <Badge variant="outline" className={cn("text-xs font-normal", attributes.status === "active" ? "text-emerald-700 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800" : "text-muted-foreground border-border")}>
                  {attributes.status === "active" ? t("spiritual_tracking_page.member_card.active") : t("spiritual_tracking_page.member_card.inactive")}
                </Badge>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1"><Flame className="size-3.5 text-orange-500 shrink-0" />{t("spiritual_tracking_page.member_card.score_label")}</span>
                <span className="font-bold text-foreground tabular-nums">{attributes.spiritual_score.toFixed(1)} / {SPIRITUAL_MAX_SCORE} {t("spiritual_tracking_page.stats.pts")}</span>
              </div>
              <Progress value={scorePercent} className="h-2 bg-muted/60" indicatorClassName={level.indicatorColor} />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {breakdownItems.map(({ key, labelKey, icon }) => {
                const val = attributes.spiritual_breakdown[key];
                if (!val) return null;
                const accuracy = key === "daily_challenge" ? attributes.daily_challenge_accuracy : null;
                const label = accuracy == null ? t(labelKey) : t("spiritual_tracking_page.breakdown.daily_challenge_accuracy", { accuracy });
                return (
                  <span key={key} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-muted/70 text-muted-foreground border border-border/40 font-medium" title={label}>
                    {icon}<span>{label}: {val.toFixed(1)}/{SPIRITUAL_BREAKDOWN_MAX[key]}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

