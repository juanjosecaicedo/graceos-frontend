"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import type { Gathering } from "../../types/gatherings";
import { formatFullDay, formatTime } from "../../utils/gatherings";
import { ChangeGatheringDialog } from "./change-gathering-dialog";

export function TakeHeader({ gathering }: { gathering: Gathering }) {
  const { t, locale } = useTranslation();
  const { name, date, start_time, status, off_schedule } = gathering;
  const notice = off_schedule ? "off_schedule" : status === "upcoming" || status === "cancelled" ? status : null;

  return (
    <header className="flex flex-col gap-3">
      <Link href={`/${locale}/attendance`} className="inline-flex h-11 items-center gap-1 self-start pr-2 font-medium text-muted-foreground hover:text-foreground sm:h-8">
        <ChevronLeft aria-hidden="true" className="size-4.5" />{t("attendance.page.title")}
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-2xl font-bold tracking-tight text-balance">{name}</h1>
          <p className="text-muted-foreground first-letter:uppercase">
            {off_schedule ? formatFullDay(date, locale) : `${formatFullDay(date, locale)}, ${formatTime(start_time, locale)}`}
          </p>
        </div>
        <ChangeGatheringDialog currentKey={gathering.key} />
      </div>
      {notice && (
        <p className="rounded-lg bg-amber-100 px-4 py-3 text-pretty text-amber-950 dark:bg-amber-950 dark:text-amber-100">
          {t(`attendances.take.notices.${notice}`)}
        </p>
      )}
    </header>
  );
}
