"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ColorDot } from "@/components/ui/color-dot";
import { useTranslation } from "@/context/i18n-context";
import type { TeamResource } from "@/modules/teams/types";

export function TeamDetailsCard({ team }: { team: TeamResource }) {
  const { t } = useTranslation();
  const a = team.attributes;
  const rows = [
    { label: t("teams.detail.church"), value: a.church?.data.name },
    { label: t("teams.detail.color"), value: <span className="flex items-center gap-2"><ColorDot color={a.color} />{a.color}</span> },
    { label: t("teams.detail.created"), value: a.created_at },
    { label: t("teams.detail.updated"), value: a.updated_at },
  ];

  return (
    <aside className="flex flex-[1_1_300px] flex-col gap-4">
      <Card>
        <CardHeader><CardTitle className="text-base">{t("teams.detail.details")}</CardTitle></CardHeader>
        <CardContent>
          <dl className="grid grid-cols-[110px_1fr] gap-y-2.5 text-sm">
            {rows.map((r) => (
              <div key={r.label} className="contents">
                <dt className="text-muted-foreground">{r.label}</dt>
                <dd className="min-w-0 break-words">{r.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
        <p className="font-semibold">{t("teams.detail.autosave_title")}</p>
        <p className="mt-1">{t("teams.detail.autosave_desc")}</p>
      </div>
    </aside>
  );
}
