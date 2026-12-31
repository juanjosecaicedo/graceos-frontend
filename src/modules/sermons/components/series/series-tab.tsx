"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { LoadError } from "@/modules/attendances/components/load-error";
import { useSeriesLibrary } from "../../hooks/useSeriesLibrary";
import { EmptyLibrary } from "../empty-library";
import { ListPagination } from "../list-pagination";
import { SeriesRow } from "./series-row";

export function SeriesTab() {
  const { t, locale } = useTranslation();
  const { query: { data, isError, isPlaceholderData, refetch }, setPage, isEmpty } = useSeriesLibrary();

  if (isError) return <LoadError message={t("sermons.series.error")} onRetry={() => refetch()} />;
  if (!data) return <Skeleton className="h-64 rounded-xl" />;
  if (isEmpty) {
    return (
      <EmptyLibrary
        title={t("sermons.series.empty.title")}
        description={t("sermons.series.empty.description")}
        action={t("sermons.series.empty.action")}
        href={`/${locale}/sermons/series/create`}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 aria-busy:opacity-60" aria-busy={isPlaceholderData}>
      <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
        {data.data.map((series) => <SeriesRow key={series.id} series={series} />)}
      </ul>
      <ListPagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />
    </div>
  );
}
