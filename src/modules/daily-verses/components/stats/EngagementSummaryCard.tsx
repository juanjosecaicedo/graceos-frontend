"use client";

import { EyeOff, MessageCircle, SmilePlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseGlobalEngagement } from "../../types";

export function EngagementSummaryCard({ engagement }: { engagement: DailyVerseGlobalEngagement }) {
  const { t } = useTranslation();
  const items = [
    { icon: SmilePlus, value: engagement.reactions_total, label: t("daily_verse.engagement.reactions_total") },
    { icon: MessageCircle, value: engagement.comments_total, label: t("daily_verse.engagement.visible_comments") },
    { icon: EyeOff, value: engagement.hidden_comments_total, label: t("daily_verse.engagement.hidden_comments") },
  ];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {t("daily_verse.engagement.title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {items.map(({ icon: Icon, value, label }) => (
          <div key={label} className="flex items-center gap-3 rounded-lg border p-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-muted">
              <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xl font-bold tabular-nums">{value.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
