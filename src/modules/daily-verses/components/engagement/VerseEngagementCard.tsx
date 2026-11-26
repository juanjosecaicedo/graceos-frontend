"use client";

import { EyeOff, MessageCircle, SmilePlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { DAILY_VERSE_REACTION_TYPES, type DailyVerseEngagementSummary } from "../../types";
import { REACTION_EMOJI } from "./reaction-emoji";

interface Props {
  engagement: DailyVerseEngagementSummary;
  hiddenComments: number;
}

export function VerseEngagementCard({ engagement, hiddenComments }: Props) {
  const { t } = useTranslation();
  const total = engagement.reactions_total;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base">{t("daily_verse.engagement.title")}</CardTitle>
        <SmilePlus className="size-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <Metric value={total} label={t("daily_verse.engagement.reactions_total")} />
          <Metric value={engagement.comments_count} label={t("daily_verse.engagement.visible_comments")} icon={<MessageCircle className="size-3.5" />} />
          <Metric value={hiddenComments} label={t("daily_verse.engagement.hidden_comments")} icon={<EyeOff className="size-3.5" />} />
        </div>
        <ul className="space-y-2">
          {DAILY_VERSE_REACTION_TYPES.map((type) => {
            const count = engagement.reactions[type] ?? 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <li key={type} className="flex items-center gap-3 text-sm">
                <span className="w-6 text-center" aria-hidden="true">{REACTION_EMOJI[type]}</span>
                <span className="w-20 shrink-0">{t(`daily_verse.engagement.reactions.${type}`)}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-10 text-right tabular-nums text-muted-foreground">{count}</span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

function Metric({ value, label, icon }: { value: number; label: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-2xl font-bold tabular-nums">{value.toLocaleString()}</p>
      <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
        {icon}
        {label}
      </p>
    </div>
  );
}
