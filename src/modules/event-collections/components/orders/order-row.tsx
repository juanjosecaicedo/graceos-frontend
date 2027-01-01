"use client";

import { useState } from "react";
import { DataTableDeleteDialog } from "@/components/data-table/data-table-delete-dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useOrderMutations } from "../../hooks/useCollectionOrders";
import type { OrderResource } from "../../types/orders";
import { describeLines, formatMoment, formatMoney } from "../../utils/format";
import { FulfillDialog } from "./fulfill-dialog";

interface Props {
  order: OrderResource;
  canFulfill: boolean;
  canCancel: boolean;
}

export function OrderRow({ order, canFulfill, canCancel }: Props) {
  const { t, locale } = useTranslation();
  const [dialog, setDialog] = useState<"fulfill" | "cancel" | null>(null);
  const { code, person, phone, lines, notes, status, total, created_at, delivery_type, delivery_name, delivery_address, event_collection_id } = order.attributes;
  const { cancel } = useOrderMutations(String(event_collection_id));
  const isOpen = status === "reserved";
  const place = delivery_type === "pickup" ? delivery_name : [delivery_address, phone].filter(Boolean).join(", ");

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-4 py-3.5">
      <div className="min-w-0 flex-[1_1_280px]">
        <p className="font-semibold">{person} <span className="font-normal text-muted-foreground tabular-nums">{code}</span></p>
        <p>{describeLines(lines)}</p>
        <p className="text-pretty text-muted-foreground">{t(`eventCollections.orders.place.${delivery_type}`, { place })}</p>
        {notes && <p className="text-pretty text-muted-foreground">{notes}</p>}
        <p className="text-muted-foreground">{formatMoment(created_at, locale, t)}</p>
      </div>
      <div className="flex-[0_0_110px] sm:text-right">
        <p className="text-base font-semibold tabular-nums">{formatMoney(total, locale)}</p>
        {!isOpen && <p className="text-muted-foreground">{t(`eventCollections.orders.status.${status}`)}</p>}
      </div>
      {isOpen && (canFulfill || canCancel) && (
        <div className="flex flex-[1_1_100%] gap-2 sm:flex-[0_0_210px] sm:justify-end">
          {canFulfill && <Button className="h-11 font-semibold sm:h-10" aria-label={`${t(`eventCollections.orders.action.${delivery_type}`)}: ${code}`} onClick={() => setDialog("fulfill")}>{t(`eventCollections.orders.action.${delivery_type}`)}</Button>}
          {canCancel && <Button variant="ghost" className="h-11 text-muted-foreground sm:h-10" aria-label={`${t("eventCollections.actions.cancel")}: ${code}`} disabled={cancel.isPending} onClick={() => setDialog("cancel")}>{t("eventCollections.actions.cancel")}</Button>}
        </div>
      )}
      <FulfillDialog order={order} open={dialog === "fulfill"} onClose={() => setDialog(null)} />
      <DataTableDeleteDialog
        open={dialog === "cancel"}
        onOpenChange={(open) => !open && setDialog(null)}
        onConfirm={() => cancel.mutate(order.id)}
        title="eventCollections.orders.cancel_title"
        description="eventCollections.orders.cancel_description"
        confirmButtonText="eventCollections.orders.cancel_confirm"
      />
    </li>
  );
}
