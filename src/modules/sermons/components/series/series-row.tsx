"use client";

import Link from "next/link";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useChurchScope } from "@/modules/church-scope/context";
import type { SeriesResource } from "../../types/series";
import { StatusBadge } from "../status-badge";

export function SeriesRow({ series: { id, attributes: series } }: { series: SeriesResource }) {
  const { t, locale } = useTranslation();
  const { churchId, churches } = useChurchScope();
  const church = churchId ? undefined : churches.find((item) => item.id === series.church_id)?.name;
  const count = series.sermons_count ?? 0;

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-2.5 p-4">
      <div className="min-w-0 flex-1 basis-64">
        <p className="font-semibold">{series.title}</p>
        {series.description && <p className="line-clamp-2 text-muted-foreground">{series.description}</p>}
        {church && <p className="text-muted-foreground">{church}</p>}
      </div>
      <p className="w-20 tabular-nums">{count === 1 ? t("sermons.list.total_one") : t("sermons.list.total_many", { count })}</p>
      <div className="w-20"><StatusBadge isPublished={series.is_published} /></div>
      <div className="flex gap-2">
        <Button asChild variant="outline" className="h-11 sm:h-9">
          <Link href={`/${locale}/sermons?series=${id}`} aria-label={`${t("sermons.series.view_sermons")}: ${series.title}`}>{t("sermons.series.view_sermons")}</Link>
        </Button>
        <PermissionGuard permissions={[PERMISSIONS.SERMONS.EDIT]}>
          <Button asChild variant="ghost" className="h-11 sm:h-9">
            <Link href={`/${locale}/sermons/series/${id}/edit`} aria-label={`${t("sermons.list.edit")}: ${series.title}`}>{t("sermons.list.edit")}</Link>
          </Button>
        </PermissionGuard>
      </div>
    </li>
  );
}
