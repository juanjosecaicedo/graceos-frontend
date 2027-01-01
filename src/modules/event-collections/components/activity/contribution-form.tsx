"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { usePaymentForm } from "../../hooks/usePaymentForm";
import { BuyerField } from "../form/buyer-field";
import { MethodField } from "../form/method-field";
import { MoneyField } from "../form/money-field";

/** Dinero que entra sin comprar nada. */
export function ContributionForm({ collectionId, onClose }: { collectionId: string; onClose: () => void }) {
  const { t } = useTranslation();
  const { control, submit, isSaving } = usePaymentForm(collectionId, onClose);

  return (
    <form noValidate onSubmit={submit} aria-label={t("eventCollections.activity.add_contribution")} className="flex flex-col gap-4 rounded-xl bg-muted p-4">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_200px_auto]">
        <BuyerField control={control} name="buyer" isOptional label={t("eventCollections.activity.contributor")} />
        <MoneyField control={control} name="amount" label={t("eventCollections.money.amount")} />
        <MethodField control={control} name="payment_method" />
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" disabled={isSaving} className="h-11 flex-1 px-5 font-semibold sm:flex-none">{isSaving && <Spinner />}{t("eventCollections.activity.save_contribution")}</Button>
        <Button type="button" variant="ghost" className="h-11" onClick={onClose}>{t("eventCollections.actions.cancel")}</Button>
      </div>
    </form>
  );
}
