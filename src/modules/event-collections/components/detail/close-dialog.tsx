"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { LoadError } from "@/modules/attendances/components/load-error";
import { useCollectionMutations } from "../../hooks/useCollectionMutations";
import { useCollectionStats } from "../../hooks/useCollections";
import type { CollectionResource, CollectionStats } from "../../types";
import { formatMoney } from "../../utils/format";

/** Muestra lo que debe haber en caja antes de registrarlo en Finanzas. */
export function CloseDialog({ collection, open, onClose }: { collection: CollectionResource; open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { data, isError, refetch } = useCollectionStats(collection.id, open);
  const { toggle } = useCollectionMutations();
  const { open_orders_count } = collection.attributes;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("eventCollections.close.title")}</DialogTitle>
          <DialogDescription>{t("eventCollections.close.description")}</DialogDescription>
        </DialogHeader>
        {data ? <Summary stats={data} /> : isError
          ? <LoadError message={t("eventCollections.close.error")} onRetry={() => refetch()} />
          : <Skeleton className="h-32 rounded-lg" />}
        {open_orders_count > 0 && (
          <p className="text-sm font-medium text-pretty text-amber-700 dark:text-amber-400">
            {open_orders_count === 1 ? t("eventCollections.close.orders_one") : t("eventCollections.close.orders_many", { count: open_orders_count })}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button variant="outline" className="h-11 flex-1 sm:flex-none" onClick={onClose}>{t("eventCollections.actions.cancel")}</Button>
          <Button
            className="h-11 flex-1 font-semibold sm:flex-none"
            disabled={!data || open_orders_count > 0 || toggle.isPending}
            onClick={() => toggle.mutate({ id: collection.id, close: true }, { onSuccess: onClose })}
          >
            {toggle.isPending && <Spinner />}{t("eventCollections.close.action")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Summary({ stats }: { stats: CollectionStats }) {
  const { t, locale } = useTranslation();
  const { collected_by_method, income_to_register, pending_amount } = stats;

  return (
    <div className="flex flex-col gap-3 text-sm">
      <dl className="flex flex-col gap-2">
        {Object.entries(collected_by_method).map(([method, amount]) => (
          <div key={method} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t(`eventCollections.methods.${method}`)}</dt>
            <dd className="tabular-nums">{formatMoney(amount, locale)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t pt-2.5 font-semibold">
          <dt>{t("eventCollections.close.income")}</dt>
          <dd className="tabular-nums">{formatMoney(income_to_register, locale)}</dd>
        </div>
      </dl>
      {pending_amount > 0 && (
        <p className="font-medium text-pretty text-amber-700 dark:text-amber-400">{t("eventCollections.close.pending", { amount: formatMoney(pending_amount, locale) })}</p>
      )}
    </div>
  );
}
