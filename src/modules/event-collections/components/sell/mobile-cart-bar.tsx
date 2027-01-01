"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import type { Cart } from "../../hooks/useCart";
import { formatMoney } from "../../utils/format";

export function MobileCartBar({ cart, onContinue }: { cart: Cart; onContinue: () => void }) {
  const { t, locale } = useTranslation();

  return (
    <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex items-center gap-3.5 border-t bg-card px-4 py-3 lg:hidden">
      <div className="flex-1" aria-live="polite">
        <p className="text-lg font-bold tabular-nums">{formatMoney(cart.total, locale)}</p>
        <p className="text-muted-foreground">{cart.units === 1 ? t("eventCollections.sell.units_one") : t("eventCollections.sell.units_many", { count: cart.units })}</p>
      </div>
      <Button type="button" className="h-12 px-6 font-semibold" onClick={onContinue}>{t("eventCollections.sell.continue")}</Button>
    </div>
  );
}
