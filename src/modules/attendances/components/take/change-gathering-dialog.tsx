"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTranslation } from "@/context/i18n-context";
import { useGatherings } from "../../hooks/useAttendanceQueries";
import { formatFullDay, getRef, takeHref } from "../../utils/gatherings";
import { GatheringStatusText } from "../gatherings/gathering-status";

export function ChangeGatheringDialog({ currentKey }: { currentKey: string }) {
  const { t, locale } = useTranslation();
  const [open, setOpen] = useState(false);
  const { data, hasNextPage, isFetching, fetchNextPage } = useGatherings();
  const gatherings = data?.items.filter(({ status }) => status !== "upcoming" && status !== "cancelled") ?? [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 sm:h-10">{t("attendances.change.open")}</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85svh] grid-rows-[auto_minmax(0,1fr)] gap-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("attendances.change.title")}</DialogTitle>
          <DialogDescription>{t("attendances.change.description")}</DialogDescription>
        </DialogHeader>
        <div className="-mx-2 flex flex-col gap-1 overflow-y-auto px-2">
          {gatherings.map((gathering) => (
            <Link
              key={gathering.key}
              href={takeHref(locale, getRef(gathering))}
              aria-current={gathering.key === currentKey || undefined}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-muted aria-[current]:bg-primary/10 dark:aria-[current]:bg-primary/40"
            >
              <p className="font-semibold">{gathering.name}</p>
              <p className="first-letter:uppercase">{formatFullDay(gathering.date, locale)}</p>
              <GatheringStatusText gathering={gathering} />
            </Link>
          ))}
          {hasNextPage && (
            <Button variant="outline" className="mt-2 h-11 self-start sm:h-10" disabled={isFetching} onClick={() => fetchNextPage()}>
              {t("attendances.gatherings.more")}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
