"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import type { Cart } from "../../hooks/useCart";
import { formatMoney, withVariant } from "../../utils/format";

export function CartLines({ cart }: { cart: Cart }) {
  const { t, locale } = useTranslation();

  return (
    <ul className="flex flex-col gap-3">
      {cart.lines.map(({ item, variant, quantity }) => {
        const name = withVariant(item.attributes.name, variant.name);
        return (
          <li key={variant.id} className="flex items-center gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{name}</p>
              <p className="text-muted-foreground tabular-nums">{formatMoney(item.attributes.price, locale)}</p>
            </div>
            <div className="flex items-center rounded-lg border">
              <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={t("eventCollections.sell.less", { name })} onClick={() => cart.change(variant, -1)}>
                <Minus aria-hidden="true" />
              </Button>
              <span className="min-w-5 text-center font-semibold tabular-nums">{quantity}</span>
              <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={t("eventCollections.sell.more", { name })} disabled={quantity >= variant.stock} onClick={() => cart.change(variant, 1)}>
                <Plus aria-hidden="true" />
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
