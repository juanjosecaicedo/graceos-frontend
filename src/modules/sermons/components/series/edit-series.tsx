"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { LoadError } from "@/modules/attendances/components/load-error";
import { useSeries } from "../../hooks/useSeries";
import { SeriesForm } from "./series-form";

export function EditSeries({ id }: { id: string }) {
  const { t } = useTranslation();
  const { data, error, refetch } = useSeries(id);

  if (data) return <SeriesForm series={data.data} />;
  if (error) {
    const isMissing = (error as { status?: number }).status === 404;
    return <LoadError message={t(isMissing ? "sermons.series.not_found" : "sermons.series.error")} onRetry={() => refetch()} />;
  }
  return <Skeleton className="mx-auto h-[400px] w-full max-w-3xl rounded-xl" />;
}
