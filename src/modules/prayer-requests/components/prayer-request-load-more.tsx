"use client";

import { Loader2 } from "lucide-react";
import { useLoadMoreRef } from "@/modules/teams/hooks/useLoadMoreRef";

interface Props {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => unknown;
}

/** Sentinel that loads the next page of an activity list when it scrolls into view. */
export function PrayerRequestLoadMore(props: Props) {
  const ref = useLoadMoreRef(props);
  if (!props.hasNextPage) return null;

  return (
    <div ref={ref} className="flex justify-center py-3">
      {props.isFetchingNextPage && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
    </div>
  );
}
