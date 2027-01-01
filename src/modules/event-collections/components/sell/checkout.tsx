"use client";

import { useId } from "react";
import { Controller, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import type { Cart } from "../../hooks/useCart";
import { useCheckout } from "../../hooks/useCheckout";
import { formatMoney } from "../../utils/format";
import { BuyerField } from "../form/buyer-field";
import { MethodField } from "../form/method-field";
import { MoneyField } from "../form/money-field";
import { CartLines } from "./cart-lines";

export function Checkout({ collectionId, cart, onSold }: { collectionId: string; cart: Cart; onSold: () => void }) {
  const { t, locale } = useTranslation();
  const { form: { control }, submit, isSelling } = useCheckout(collectionId, cart, onSold);
  const [isPartial, paid] = useWatch({ control, name: ["is_partial", "paid_amount"] });
  const partialId = useId();
  const debt = Math.max(cart.total - Number(paid), 0);
  const charged = isPartial ? Math.min(Number(paid), cart.total) : cart.total;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <CartLines cart={cart} />
      <p className="flex items-baseline justify-between border-t pt-3.5 font-semibold">
        {t("eventCollections.sell.total")}
        <strong className="text-2xl font-bold tabular-nums" aria-live="polite">{formatMoney(cart.total, locale)}</strong>
      </p>
      <BuyerField control={control} name="buyer" label={t("eventCollections.sell.buyer")} isOptional={!isPartial} />
      <MethodField control={control} name="payment_method" />
      <Controller control={control} name="is_partial" render={({ field }) => (
        <label htmlFor={partialId} className="flex min-h-11 cursor-pointer items-center gap-2.5">
          <Checkbox id={partialId} checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} className="size-5" />
          {t("eventCollections.sell.partial")}
        </label>
      )} />
      {isPartial && (
        <div className="flex flex-col gap-2">
          <MoneyField control={control} name="paid_amount" label={t("eventCollections.sell.paid_today")} />
          <p className="font-medium text-amber-700 dark:text-amber-400">{t("eventCollections.sell.will_owe", { amount: formatMoney(debt, locale) })}</p>
        </div>
      )}
      <Button type="submit" disabled={isSelling} className="h-12 text-base font-semibold">
        {isSelling && <Spinner />}
        {charged > 0 ? t("eventCollections.sell.charge", { amount: formatMoney(charged, locale) }) : t("eventCollections.sell.save")}
      </Button>
    </form>
  );
}
