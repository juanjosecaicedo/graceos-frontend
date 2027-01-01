"use client";

import { useTranslation } from "@/context/i18n-context";
import { BackLink } from "@/modules/sermons/components/back-link";
import type { CollectionResource } from "../../types";
import { formatEventDates, formatMoney } from "../../utils/format";
import { ProgressLine } from "../progress-line";
import { CollectionMenu } from "./collection-menu";

export function CollectionHeader({ collection, onShowDebts }: { collection: CollectionResource; onShowDebts: () => void }) {
  const { t, locale } = useTranslation();
  const { name, event, pending_amount } = collection.attributes;

  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <BackLink href={`/${locale}/event-collections`} label={t("eventCollections.title")} />
        <CollectionMenu collection={collection} />
      </div>
      <div className="flex flex-wrap items-end gap-x-10 gap-y-3.5">
        <div className="min-w-0 flex-[1_1_300px]">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{name}</h1>
          {event && <p className="mt-0.5 text-muted-foreground">{event.title}, {formatEventDates(event, locale)}</p>}
        </div>
        <div className="min-w-60 flex-[0_1_300px]"><ProgressLine collection={collection.attributes} isLarge /></div>
        {pending_amount > 0 && (
          <button type="button" onClick={onShowDebts} className="min-h-11 text-left">
            <span className="block text-xl font-bold tabular-nums">{formatMoney(pending_amount, locale)}</span>
            <span className="text-muted-foreground underline underline-offset-3">{t("eventCollections.money.pending")}</span>
          </button>
        )}
      </div>
    </header>
  );
}
