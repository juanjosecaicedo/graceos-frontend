"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Send } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useCompetitionActions } from "../../../hooks/useCompetitionActions";
import { GroupCompetitionResource } from "../../../types";
import { formatDay, unitsCount } from "../competition-dates";
import { CompetitionDeleteButton } from "../competition-delete-button";
import { CompetitionStageBadge } from "../competition-stage-badge";
import { CompetitionThumb } from "../competition-thumb";

/** Image, name, stage and the actions of a competition: edit, publish or resend the notice. */
export function CompetitionDetailHeader({ competition }: { competition: GroupCompetitionResource }) {
  const { t, locale } = useTranslation();
  const { id, attributes: c } = competition;
  const router = useRouter();
  const { publish } = useCompetitionActions(id);
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.competitions.detail.${key}`, params);

  const facts = [
    t(`daily_challenges.competitions.scope.${c.scope}`),
    k(`units_${c.scope}`, { count: unitsCount(c) }),
    c.has_representatives ? k(`reps_${c.scope}`, { count: c.seats }) : k("no_reps"),
    ...(c.has_representatives ? [k("per_day", { count: c.questions_per_day })] : []),
    c.published_at ? k("published_on", { date: formatDay(c.published_at.slice(0, 10), locale) }) : k("not_published"),
  ];

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <CompetitionThumb name={c.name} url={c.image_url} className="aspect-video h-auto w-full sm:w-44" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold">{c.name}</h2>
          <CompetitionStageBadge stage={c.stage} />
        </div>
        <p className="text-sm text-muted-foreground">{facts.join(" · ")}</p>
        {c.prize && <p className="text-sm">{t("daily_challenges.competitions.prize", { prize: c.prize })}</p>}
      </div>
      {c.can_manage && (
        <div className="flex flex-wrap gap-2">
          <PermissionGuard permissions={[PERMISSIONS.DAILY_CHALLENGES.EDIT]}>
            <Button variant="outline" asChild>
              <Link href={`/${locale}/daily-challenges/competitions/${id}/edit`}><Pencil data-icon="inline-start" />{k("edit")}</Link>
            </Button>
            {c.stage !== "finished" && (
              <Button variant={c.stage === "draft" ? "default" : "outline"} disabled={publish.isPending} onClick={() => publish.mutate()}>
                <Send data-icon="inline-start" />
                {c.stage === "draft" ? k("publish") : k("resend")}
              </Button>
            )}
          </PermissionGuard>
          <PermissionGuard permissions={[PERMISSIONS.DAILY_CHALLENGES.DELETE]}>
            <CompetitionDeleteButton id={id} name={c.name} onDeleted={() => router.push(`/${locale}/daily-challenges?tab=groups`)} />
          </PermissionGuard>
        </div>
      )}
    </div>
  );
}
