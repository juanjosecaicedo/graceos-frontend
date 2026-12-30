"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useMemberActivity } from "../../../hooks/useMemberProfileQueries";
import { ACTIVITY_CATEGORIES, type ActivityCategory } from "../../../types/profile";
import { ActivityItem } from "./activity-item";

const PAGE = 20;
/** The most the API returns. */
const MAX = 200;

export function ActivityTab({ memberId }: { memberId: string }) {
  const { t } = useTranslation();
  const [category, setCategory] = useState<ActivityCategory>();
  const [limit, setLimit] = useState(PAGE);
  const { data, isLoading, isError, isFetching, refetch } = useMemberActivity(memberId, { category, limit });
  const items = data?.data ?? [];

  const choose = (next?: ActivityCategory) => {
    setCategory(next);
    setLimit(PAGE);
  };

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div role="group" aria-label={t("members.profile.activity.filter")} className="flex flex-wrap gap-2">
        {[undefined, ...ACTIVITY_CATEGORIES].map((item) => (
          <Button
            key={item ?? "all"}
            variant="outline"
            aria-pressed={category === item}
            className="h-11 aria-pressed:border-primary aria-pressed:bg-primary/10 sm:h-9 dark:aria-pressed:border-green-400 dark:aria-pressed:bg-primary/40"
            onClick={() => choose(item)}
          >
            {t(`members.profile.activity.categories.${item ?? "all"}`)}
          </Button>
        ))}
      </div>
      {isLoading && <Skeleton className="h-64 rounded-xl" />}
      {isError && (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-muted-foreground">{t("members.profile.activity.error")}</p>
          <Button variant="outline" onClick={() => refetch()}>{t("members.profile.activity.retry")}</Button>
        </div>
      )}
      {data && items.length === 0 && (
        <p className="rounded-xl bg-card p-5 text-pretty text-muted-foreground ring-1 ring-foreground/10">{t("members.profile.activity.empty")}</p>
      )}
      {items.length > 0 && (
        <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10" aria-busy={isFetching}>
          {items.map((item) => <ActivityItem key={item.id} activity={item.attributes} />)}
        </ul>
      )}
      {data?.meta.has_more && limit < MAX && (
        <Button variant="outline" className="h-11 self-start sm:h-9" disabled={isFetching} onClick={() => setLimit(limit + PAGE)}>
          {t("members.profile.activity.more")}
        </Button>
      )}
    </div>
  );
}
