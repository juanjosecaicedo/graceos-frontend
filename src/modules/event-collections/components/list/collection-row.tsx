"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useCollectionAccess } from "../../hooks/useCollectionAccess";
import type { CollectionResource } from "../../types";
import { formatEventDates, formatMoney } from "../../utils/format";
import { ProgressLine } from "../progress-line";

export function CollectionRow({ collection }: { collection: CollectionResource }) {
  const { t, locale } = useTranslation();
  const { canCreate } = useCollectionAccess(collection);
  const { attributes } = collection;
  const { name, event, pending_amount, items_count, sold_out_count, available_units, open_orders_count } = attributes;
  const action = t(canCreate && items_count > 0 ? "eventCollections.list.sell" : "eventCollections.list.view");

  const stock = () => {
    if (items_count === 0) return t("eventCollections.list.no_items");
    if (sold_out_count > 0) return sold_out_count === 1 ? t("eventCollections.list.sold_out_one") : t("eventCollections.list.sold_out_many", { count: sold_out_count });
    return available_units === 1 ? t("eventCollections.list.units_one") : t("eventCollections.list.units_many", { count: available_units });
  };

  return (
    <li className="flex flex-wrap items-center gap-x-7 gap-y-3 p-4">
      <div className="min-w-0 flex-[1_1_260px]">
        <p className="text-base font-semibold">{name}</p>
        {event && <p className="text-muted-foreground">{event.title}, {formatEventDates(event, locale)}</p>}
      </div>
      <div className="flex-[1_1_200px] sm:max-w-60"><ProgressLine collection={attributes} /></div>
      <div className="flex-[1_1_150px] sm:max-w-44">
        {pending_amount > 0
          ? <p className="font-medium text-amber-700 tabular-nums dark:text-amber-400">{t("eventCollections.list.pending", { amount: formatMoney(pending_amount, locale) })}</p>
          : <p className="font-medium">{t("eventCollections.list.nothing_pending")}</p>}
        <p className="text-muted-foreground">{stock()}</p>
        {open_orders_count > 0 && <p className="font-medium">{open_orders_count === 1 ? t("eventCollections.list.orders_one") : t("eventCollections.list.orders_many", { count: open_orders_count })}</p>}
      </div>
      <Button asChild variant="outline" className="h-11 w-full px-4 font-semibold sm:w-24">
        <Link href={`/${locale}/event-collections/${collection.id}`} aria-label={`${action}: ${name}`}>{action}</Link>
      </Button>
    </li>
  );
}
