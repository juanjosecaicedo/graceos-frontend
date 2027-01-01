"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { useStockMovements } from "../../hooks/useCollections";
import type { MovementAttributes } from "../../types/inventory";
import { formatMoment, withVariant } from "../../utils/format";

export function MovementList({ collectionId }: { collectionId: string }) {
  const { t, locale } = useTranslation();
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useStockMovements(collectionId);
  const movements = data?.pages.flatMap((page) => page.data) ?? [];
  if (movements.length === 0) return null;

  const explain = ({ reason, person }: MovementAttributes) =>
    person ? t(`eventCollections.reasons.${reason}_of`, { person }) : t(`eventCollections.reasons.${reason}`);

  return (
    <section className="flex flex-col gap-1">
      <h2 className="text-base font-semibold">{t("eventCollections.movements.latest")}</h2>
      <ul className="divide-y">
        {movements.map(({ id, attributes }) => (
          <li key={id} className="flex gap-3 py-2.5">
            <span className={cn("w-9 text-right font-semibold tabular-nums", attributes.quantity > 0 && "text-primary dark:text-green-400")}>
              {attributes.quantity > 0 ? `+${attributes.quantity}` : `−${Math.abs(attributes.quantity)}`}
            </span>
            <div className="min-w-0 flex-1">
              <p>{withVariant(attributes.item_name, attributes.variant_name)}</p>
              <p className="text-muted-foreground">{explain(attributes)}</p>
              <p className="text-muted-foreground">{formatMoment(attributes.created_at, locale, t)}</p>
            </div>
          </li>
        ))}
      </ul>
      {hasNextPage && (
        <Button variant="outline" className="mt-2 h-11 sm:h-9" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>{t("eventCollections.movements.load_more")}</Button>
      )}
    </section>
  );
}
