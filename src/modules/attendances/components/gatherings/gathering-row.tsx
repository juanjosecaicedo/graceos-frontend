"use client";

import Link from "next/link";
import { usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useChurchScope } from "@/modules/church-scope/context";
import type { Gathering } from "../../types/gatherings";
import { formatDay, formatFullDay, getRef, takeHref } from "../../utils/gatherings";
import { GatheringStatusText } from "./gathering-status";

export function GatheringRow({ gathering }: { gathering: Gathering }) {
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const { church, churches } = useChurchScope();
  const { name, date, status } = gathering;
  const isTaken = status === "taken";
  const canTake = (status === "missing" || status === "today") && hasPermission(PERMISSIONS.ATTENDANCE.CREATE);

  return (
    <li className="flex items-center gap-4 px-4 py-3.5">
      <div className="w-11 shrink-0 text-center">
        <div className="text-xs text-muted-foreground">{formatDay(date, locale, { weekday: "short" })}</div>
        <div className="text-xl font-semibold tabular-nums">{Number(date.slice(8))}</div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-semibold wrap-anywhere">
          {name}
          {!church && churches.length > 1 && <span className="font-normal text-muted-foreground"> · {gathering.church.name}</span>}
        </p>
        <GatheringStatusText gathering={gathering} />
      </div>
      {(isTaken || canTake) && (
        <Button
          asChild
          variant={isTaken ? "ghost" : "outline"}
          className={isTaken ? "h-11 px-2.5 text-primary sm:h-10 dark:text-green-400" : "h-11 font-semibold sm:h-10"}
        >
          <Link
            href={takeHref(locale, getRef(gathering))}
            aria-label={t(isTaken ? "attendances.gatherings.see_label" : "attendances.gatherings.take_label", { name, date: formatFullDay(date, locale) })}
          >
            {t(isTaken ? "attendances.gatherings.see" : "attendances.gatherings.take")}
          </Link>
        </Button>
      )}
    </li>
  );
}
