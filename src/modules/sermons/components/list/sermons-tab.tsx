"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { LoadError } from "@/modules/attendances/components/load-error";
import { useSermonLibrary } from "../../hooks/useSermonLibrary";
import { EmptyLibrary } from "../empty-library";
import { ListPagination } from "../list-pagination";
import { SermonCards } from "./sermon-cards";
import { SermonFilters } from "./sermon-filters";
import { SermonTable } from "./sermon-table";

export function SermonsTab() {
  const { t, locale } = useTranslation();
  const { url, query: { data, isError, isPlaceholderData, refetch }, isEmpty } = useSermonLibrary();

  if (isEmpty) {
    return (
      <EmptyLibrary
        title={t("sermons.empty.title")}
        description={t("sermons.empty.description")}
        action={t("sermons.empty.action")}
        href={`/${locale}/sermons/create`}
      />
    );
  }

  const total = data?.meta.total ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <SermonFilters url={url} />
      {isError && <LoadError message={t("sermons.list.error")} onRetry={() => refetch()} />}
      {!data && !isError && <Skeleton className="h-96 rounded-xl" />}
      {data && total === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <p>{t("sermons.list.no_match")}</p>
          <Button variant="outline" className="h-11 sm:h-9" onClick={() => url.resetFilters()}>{t("sermons.list.clear_filters")}</Button>
        </div>
      )}
      {data && total > 0 && (
        <div className="flex flex-col gap-4 aria-busy:opacity-60" aria-busy={isPlaceholderData}>
          <SermonTable sermons={data.data} />
          <SermonCards sermons={data.data} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground" aria-live="polite">
              {total === 1 ? t("sermons.list.total_one") : t("sermons.list.total_many", { count: total })}
            </p>
            <ListPagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={url.setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
