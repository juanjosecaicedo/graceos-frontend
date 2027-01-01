"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { usePaymentForm } from "../../hooks/usePaymentForm";
import { formatMoney } from "../../utils/format";
import { MethodField } from "../form/method-field";
import { MoneyField } from "../form/money-field";

interface Props {
  collectionId: string;
  saleId: number;
  balance: number;
  person: string;
  onClose: () => void;
}

/** Cobra todo el saldo de una venta o una parte. */
export function BalanceDialog({ open, ...props }: Props & { open: boolean }) {
  const { t, locale } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={(next) => !next && props.onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("eventCollections.activity.collect")}</DialogTitle>
          <DialogDescription>{t("eventCollections.activity.owes", { person: props.person, amount: formatMoney(props.balance, locale) })}</DialogDescription>
        </DialogHeader>
        <BalanceForm {...props} />
      </DialogContent>
    </Dialog>
  );
}

function BalanceForm({ collectionId, saleId, balance, onClose }: Props) {
  const { t } = useTranslation();
  const { control, submit, isSaving } = usePaymentForm(collectionId, onClose, { id: saleId, balance });

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <MoneyField control={control} name="amount" label={t("eventCollections.money.amount")} />
      <MethodField control={control} name="payment_method" />
      <Button type="submit" disabled={isSaving} className="h-12 font-semibold">{isSaving && <Spinner />}{t("eventCollections.activity.register_payment")}</Button>
    </form>
  );
}
