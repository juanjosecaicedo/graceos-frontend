"use client";

import UserAvatar from "@/components/user-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { usePrayerRequestPrayers } from "../hooks/usePrayerWallQueries";
import { PrayerRequestLoadMore } from "./prayer-request-load-more";

interface Props {
  requestId: string;
  formatDate: (val: string | null | undefined) => string;
}

/** Members who are praying for the request. */
export function PrayerRequestPrayersPanel({ requestId, formatDate }: Props) {
  const { t } = useTranslation();
  const query = usePrayerRequestPrayers(requestId);
  const items = query.data?.pages.flatMap((page) => page.data) ?? [];

  if (query.isLoading) return <Skeleton className="h-24 w-full" />;
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{t("prayer_requests.prayers.empty")}</p>;
  }

  return (
    <ul className="divide-y">
      {items.map((item) => {
        const name = item.attributes.member?.full_name ?? "—";
        return (
          <li key={item.id} className="flex items-center gap-3 py-2">
            <UserAvatar name={name} avatar={item.attributes.member?.avatar_url ?? undefined} />
            <span className="flex-1 text-sm font-medium">{name}</span>
            <span className="text-xs text-muted-foreground">{formatDate(item.attributes.prayed_at)}</span>
          </li>
        );
      })}
      <PrayerRequestLoadMore
        hasNextPage={Boolean(query.hasNextPage)}
        isFetchingNextPage={query.isFetchingNextPage}
        fetchNextPage={query.fetchNextPage}
      />
    </ul>
  );
}
