"use client";

import Link from "next/link";
import { HeartCrack, ChevronRight } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { useSpiritualTracking } from "@/modules/spiritual-tracking/hooks/useSpiritualTrackingQueries";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const LOW_COUNT = 5;

function getLevelKey(score: number): string {
  if (score >= 25) return "leader";
  if (score >= 18) return "mature";
  if (score >= 10) return "growing";
  return "new_believer";
}

interface Props {
  church: string | number | undefined;
}

export default function LowSpiritualLevelAlert({ church }: Props) {
  const { hasPermission } = useAuth();
  const { t } = useTranslation();
  const church_id = church as number;

  const canView = hasPermission("view_spiritual_tracking");

  const { data, isLoading } = useSpiritualTracking(
    { church_id },
    { enabled: canView && !!church_id },
  );

  if (!canView || !church_id) return null;

  if (isLoading) {
    return (
      <div className="rounded-lg border border-red-300 bg-red-50 shadow-xs dark:border-red-800 dark:bg-red-950/30">
        <div className="flex items-center gap-2 border-b border-red-200 px-4 py-3 dark:border-red-800">
          <HeartCrack className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          <Skeleton className="h-5 w-40 bg-red-200/70 dark:bg-red-800/50" />
          <Skeleton className="ml-auto h-5 w-20 rounded-full bg-red-200/70 dark:bg-red-800/50" />
        </div>
        <ul className="divide-y divide-red-200 dark:divide-red-800">
          {Array.from({ length: 3 }).map((_, index) => (
            <li key={index} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-red-200/70 dark:bg-red-800/50" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32 bg-red-200/70 dark:bg-red-800/50" />
                <Skeleton className="h-3 w-24 bg-red-200/70 dark:bg-red-800/50" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const lowest = [...(data?.data ?? [])]
    .sort((a, b) => a.attributes.spiritual_score - b.attributes.spiritual_score)
    .slice(0, LOW_COUNT);

  if (lowest.length === 0) return null;

  return (
    <div className="rounded-lg border border-red-300 bg-red-50 shadow-xs dark:border-red-800 dark:bg-red-950/30">
      <div className="flex items-center gap-2 border-b border-red-200 px-4 py-3 dark:border-red-800">
        <HeartCrack className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
        <h2 className="font-semibold text-red-900 dark:text-red-300">
          {t("dashboard.spiritual_tracking_alert.title")}
        </h2>
        <Badge
          variant="outline"
          className="ml-auto border-red-400 text-red-800 dark:border-red-700 dark:text-red-300"
        >
          {t("dashboard.spiritual_tracking_alert.count", {
            count: lowest.length,
          })}
        </Badge>
      </div>

      <ul className="divide-y divide-red-200 dark:divide-red-800">
        {lowest.map((member) => {
          const attrs = member.attributes;
          const initials =
            `${attrs.first_name?.[0] ?? ""}${attrs.last_name?.[0] ?? ""}`.toUpperCase();

          return (
            <li key={member.id}>
              <Link
                href={`/members/${member.id}/edit`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-red-100/60 dark:hover:bg-red-900/30"
              >
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback className="bg-red-200 text-xs text-red-900 dark:bg-red-800 dark:text-red-200">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-none">
                    {attrs.full_name}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-red-700 dark:text-red-400">
                    {t(`members.filters.${getLevelKey(attrs.spiritual_score)}`)}{" "}
                    · {attrs.spiritual_score.toFixed(1)} pts
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-red-500" />
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-red-200 px-4 py-2 text-right dark:border-red-800">
        <Link
          href="/spiritual-tracking"
          className="text-xs font-medium text-red-800 hover:underline dark:text-red-300"
        >
          {t("dashboard.spiritual_tracking_alert.view_all")}
        </Link>
      </div>
    </div>
  );
}
