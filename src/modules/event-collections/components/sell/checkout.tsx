"use client";

import { useWatch, type Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import type { Cart } from "../../hooks/useCart";
import { useCheckout } from "../../hooks/useCheckout";
import { formatMoney } from "../../utils/format";
import type { PartialValues } from "../../validations";
import { BuyerField } from "../form/buyer-field";
import { MethodField } from "../form/method-field";
import { PartialPayment } from "../form/partial-payment";
import { CartLines } from "./cart-lines";

export function Checkout({ collectionId, cart, onSold }: { collectionId: string; cart: Cart; onSold: () => void }) {
  const { t, locale } = useTranslation();
  const { form: { control }, submit, isSelling } = useCheckout(collectionId, cart, onSold);
  const [isPartial, paid] = useWatch({ control, name: ["is_partial", "paid_amount"] });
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
      <PartialPayment control={control as unknown as Control<PartialValues>} total={cart.total} />
      <Button type="submit" disabled={isSelling} className="h-12 text-base font-semibold">
        {isSelling && <Spinner />}
        {charged > 0 ? t("eventCollections.sell.charge", { amount: formatMoney(charged, locale) }) : t("eventCollections.sell.save")}
      </Button>
    </form>
  );
}
