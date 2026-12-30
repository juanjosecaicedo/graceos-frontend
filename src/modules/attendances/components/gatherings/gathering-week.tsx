"use client";

import { useTranslation } from "@/context/i18n-context";
import type { Gathering } from "../../types/gatherings";
import { formatRange } from "../../utils/gatherings";
import { GatheringRow } from "./gathering-row";

export function GatheringWeek({ monday, sunday, items, isCurrent }: {
  monday: string;
  sunday: string;
  items: Gathering[];
  isCurrent: boolean;
}) {
  const { t, locale } = useTranslation();
  const title = isCurrent ? t("attendances.gatherings.this_week") : formatRange(monday, sunday, locale);

  return (
    <section aria-label={title} className="flex flex-col gap-2.5">
      <h2 className="font-semibold text-muted-foreground">{title}</h2>
      <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
        {items.map((gathering) => <GatheringRow key={gathering.key} gathering={gathering} />)}
      </ul>
    </section>
  );
}
