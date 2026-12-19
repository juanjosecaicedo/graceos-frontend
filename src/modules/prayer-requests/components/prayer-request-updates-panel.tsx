"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { usePrayerRequestUpdates } from "../hooks/usePrayerWallQueries";
import { PrayerRequestLoadMore } from "./prayer-request-load-more";

interface Props {
  requestId: string;
  formatDate: (val: string | null | undefined) => string;
}

/** The author's follow-ups, newest first, as a timeline. */
export function PrayerRequestUpdatesPanel({ requestId, formatDate }: Props) {
  const { t } = useTranslation();
  const query = usePrayerRequestUpdates(requestId);
  const items = query.data?.pages.flatMap((page) => page.data) ?? [];

  if (query.isLoading) return <Skeleton className="h-24 w-full" />;
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{t("prayer_requests.updates.empty")}</p>;
  }

  return (
    <ol className="space-y-4 border-l pl-4">
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-foreground" aria-hidden="true" />
          <p className="text-xs text-muted-foreground">{formatDate(item.attributes.created_at)}</p>
          <p className="mt-0.5 whitespace-pre-wrap text-sm">{item.attributes.body}</p>
        </li>
      ))}
      <PrayerRequestLoadMore
        hasNextPage={Boolean(query.hasNextPage)}
        isFetchingNextPage={query.isFetchingNextPage}
        fetchNextPage={query.fetchNextPage}
      />
    </ol>
  );
}
