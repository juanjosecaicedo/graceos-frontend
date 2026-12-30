"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useGatherings, useRoster } from "../../hooks/useAttendanceQueries";
import type { GatheringRef } from "../../types/gatherings";
import { getRef, parseRef, pickCurrent, refKey } from "../../utils/gatherings";
import { LoadError } from "../load-error";
import { Roster } from "./roster";

/** The gathering of the URL or, without one, the current one. */
export function TakeContent() {
  const params = useSearchParams();
  const fromUrl = parseRef(params);
  const openScanner = params.get("scan") === "1";

  if (!fromUrl) return <CurrentGathering openScanner={openScanner} />;
  return <LoadedRoster key={refKey(fromUrl)} gatheringRef={fromUrl} openScanner={openScanner} />;
}

function CurrentGathering({ openScanner }: { openScanner: boolean }) {
  const { t, locale } = useTranslation();
  const { data, isError, refetch } = useGatherings();

  if (isError) return <LoadError message={t("attendances.gatherings.error")} onRetry={() => refetch()} />;
  if (!data) return <TakeSkeleton />;

  const current = pickCurrent(data.items);
  if (current) return <LoadedRoster key={current.key} gatheringRef={getRef(current)} openScanner={openScanner} />;

  return (
    <div className="mx-auto w-full max-w-3xl rounded-xl bg-card p-5 text-sm ring-1 ring-foreground/10">
      <h1 className="text-base font-semibold">{t("attendances.take.none_title")}</h1>
      <p className="mt-1 text-pretty text-muted-foreground">{t("attendances.take.none")}</p>
      <Link href={`/${locale}/attendance`} className="mt-3 inline-block font-medium underline underline-offset-4">
        {t("attendances.take.back")}
      </Link>
    </div>
  );
}

function LoadedRoster({ gatheringRef, openScanner }: { gatheringRef: GatheringRef; openScanner: boolean }) {
  const { t } = useTranslation();
  const { data, error, refetch } = useRoster(gatheringRef);

  const isMissing = (error as { status?: number } | null)?.status === 404;
  if (error && !data) return <LoadError message={t(isMissing ? "attendances.take.not_found" : "attendances.take.error")} onRetry={() => refetch()} />;
  if (!data) return <TakeSkeleton />;

  return <Roster gatheringRef={gatheringRef} openScanner={openScanner} {...data.data.attributes} />;
}

export function TakeSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Skeleton className="h-16 rounded-xl" />
      <Skeleton className="h-12 rounded-xl" />
      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}
