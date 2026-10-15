"use client";

import Link from "next/link";
import { UserPlus, Calendar, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import UserAvatar from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function VisitorsAlert({
  church,
}: {
  church?: number | string;
}) {
  const { hasPermission } = useAuth();
  const { locale, t } = useTranslation();
  const dateFnsLocale = locale === "es" ? es : enUS;

  const canView = hasPermission("view_members");

  const { data, isLoading } = useMembers(
    {
      page: 1,
      perPage: 10,
      is_visitor: true,
      ...(church && { churchIds: String(church) }),
    },
    { enabled: canView },
  );

  if (!canView) return null;

  if (isLoading) {
    return (
      <div className="rounded-lg border border-lime-300 bg-lime-50 shadow-xs dark:border-lime-800 dark:bg-lime-950/30">
        <div className="flex items-center gap-2 border-b border-lime-200 px-4 py-3 dark:border-lime-800">
          <UserPlus className="h-5 w-5 shrink-0 text-lime-700 dark:text-lime-400" />
          <Skeleton className="h-5 w-40 bg-lime-200/70 dark:bg-lime-800/50" />
          <Skeleton className="ml-auto h-5 w-20 rounded-full bg-lime-200/70 dark:bg-lime-800/50" />
        </div>
        <ul className="divide-y divide-lime-200 dark:divide-lime-800">
          {Array.from({ length: 3 }).map((_, index) => (
            <li key={index} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-lime-200/70 dark:bg-lime-800/50" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32 bg-lime-200/70 dark:bg-lime-800/50" />
                <Skeleton className="h-3 w-24 bg-lime-200/70 dark:bg-lime-800/50" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (!data?.data?.length) return null;

  const visitors = data.data;
  const total = data.meta?.total ?? visitors.length;

  return (
    <div className="rounded-lg border border-lime-300 bg-lime-50 shadow-xs dark:border-lime-800 dark:bg-lime-950/30">
      <div className="flex items-center gap-2 border-b border-lime-200 px-4 py-3 dark:border-lime-800">
        <UserPlus className="h-5 w-5 shrink-0 text-lime-700 dark:text-lime-400" />
        <h2 className="font-semibold text-lime-900 dark:text-lime-300">
          {t("dashboard.visitors_alert.title")}
        </h2>
        <Badge
          variant="outline"
          className="ml-auto border-lime-400 text-lime-800 dark:border-lime-700 dark:text-lime-300"
        >
          {t("dashboard.visitors_alert.count", { count: total })}
        </Badge>
      </div>

      <ul className="divide-y divide-lime-200 dark:divide-lime-800">
        {visitors.map((visitor) => {
          const attrs = visitor.attributes;

          return (
            <li key={visitor.id}>
              <Link
                href={`/members/visitors/${visitor.id}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-lime-100/60 dark:hover:bg-lime-900/30"
              >
                <UserAvatar
                  name={attrs.full_name}
                  color={attrs.color}
                  className="h-8 w-8 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-none">
                    {attrs.full_name}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-lime-800 dark:text-lime-400">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(attrs.membership_date), "dd MMM yyyy", {
                      locale: dateFnsLocale,
                    })}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-lime-600" />
              </Link>
            </li>
          );
        })}
      </ul>

      {total > visitors.length && (
        <div className="border-t border-lime-200 px-4 py-2 text-right dark:border-lime-800">
          <Link
            href="/members/visitors"
            className="text-xs font-medium text-lime-800 hover:underline dark:text-lime-300"
          >
            {t("dashboard.visitors_alert.view_all")}
          </Link>
        </div>
      )}
    </div>
  );
}
