"use client";

import type { Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { useFulfillForm } from "../../hooks/useFulfillForm";
import type { OrderResource } from "../../types/orders";
import { describeLines, formatMoney } from "../../utils/format";
import type { PartialValues } from "../../validations";
import { MethodField } from "../form/method-field";
import { PartialPayment } from "../form/partial-payment";

/** Entrega o envía un apartado y anota lo que se paga. */
export function FulfillDialog({ order, open, onClose }: { order: OrderResource; open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { delivery_type, person, code, lines } = order.attributes;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(`eventCollections.orders.fulfill.${delivery_type}`, { person: person ?? code })}</DialogTitle>
          <DialogDescription>{describeLines(lines)}</DialogDescription>
        </DialogHeader>
        <FulfillForm order={order} onDone={onClose} />
      </DialogContent>
    </Dialog>
  );
}

function FulfillForm({ order, onDone }: { order: OrderResource; onDone: () => void }) {
  const { t, locale } = useTranslation();
  const { control, submit, isSaving } = useFulfillForm(order, onDone);
  const { total, shipping_cost, delivery_type } = order.attributes;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4 text-sm">
      <dl className="flex flex-col gap-2 border-y py-3">
        {shipping_cost > 0 && (
          <div className="flex justify-between text-muted-foreground"><dt>{t("eventCollections.orders.shipping")}</dt><dd className="tabular-nums">{formatMoney(shipping_cost, locale)}</dd></div>
        )}
        <div className="flex items-baseline justify-between font-semibold"><dt>{t("eventCollections.sell.total")}</dt><dd className="text-xl font-bold tabular-nums">{formatMoney(total, locale)}</dd></div>
      </dl>
      <MethodField control={control} name="payment_method" />
      <PartialPayment control={control as unknown as Control<PartialValues>} total={total} />
      <Button type="submit" disabled={isSaving} className="h-12 font-semibold">{isSaving && <Spinner />}{t(`eventCollections.orders.confirm.${delivery_type}`)}</Button>
    </form>
  );
}
