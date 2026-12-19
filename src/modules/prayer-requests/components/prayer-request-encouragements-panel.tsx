"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { usePrayerRequestEncouragements } from "../hooks/usePrayerWallQueries";
import { usePrayerWallMutations } from "../hooks/usePrayerWallMutations";
import { PrayerRequestEncouragementItem } from "./prayer-request-encouragement-item";
import { PrayerRequestLoadMore } from "./prayer-request-load-more";

interface Props {
  requestId: string;
  formatDate: (val: string | null | undefined) => string;
}

export function PrayerRequestEncouragementsPanel({ requestId, formatDate }: Props) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const query = usePrayerRequestEncouragements(requestId);
  const { moderateEncouragement } = usePrayerWallMutations();
  const items = query.data?.pages.flatMap((page) => page.data) ?? [];

  if (query.isLoading) return <Skeleton className="h-24 w-full" />;
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{t("prayer_requests.encouragements.empty")}</p>;
  }

  return (
    <div>
      {items.map((item) => (
        <PrayerRequestEncouragementItem
          key={item.id}
          item={item}
          canModerate={hasPermission(PERMISSIONS.PRAYER_REQUESTS.MODERATE)}
          disabled={moderateEncouragement.isPending}
          formatDate={formatDate}
          onModerate={(action) => moderateEncouragement.mutate({ id: item.id, requestId, action })}
        />
      ))}
      <PrayerRequestLoadMore
        hasNextPage={Boolean(query.hasNextPage)}
        isFetchingNextPage={query.isFetchingNextPage}
        fetchNextPage={query.fetchNextPage}
      />
    </div>
  );
}
