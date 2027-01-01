"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import type { Cart } from "../../hooks/useCart";
import type { ItemResource } from "../../types/inventory";
import { formatMoney, withVariant } from "../../utils/format";
import { StockLabel } from "../stock-label";
import { ProductPhoto } from "./product-photo";

/** Cada toque en una talla o en "Agregar" suma una unidad a la venta. */
export function ProductCard({ item, cart }: { item: ItemResource; cart: Cart }) {
  const { t, locale } = useTranslation();
  const { name, price, image_url, variants, is_out_of_stock } = item.attributes;

  return (
    <article className="flex flex-col gap-2.5 rounded-xl bg-card p-3 ring-1 ring-foreground/10">
      <ProductPhoto url={image_url} className="h-24 w-full" />
      <div className="flex-1">
        <h3 className="font-semibold">{name}</h3>
        <p className="mt-0.5 flex flex-wrap justify-between gap-x-2">
          <span className="tabular-nums">{formatMoney(price, locale)}</span>
          <StockLabel item={item.attributes} className="text-muted-foreground" />
        </p>
      </div>
      <div role="group" aria-label={t("eventCollections.sell.add_item", { name })} className="grid grid-cols-[repeat(auto-fit,minmax(3.5rem,1fr))] gap-1.5">
        {variants.map((variant) => {
          const quantity = cart.quantityOf(variant.id);
          const label = variant.name ?? t(is_out_of_stock ? "eventCollections.stock.sold_out" : "eventCollections.sell.add");
          return (
            <Button
              key={variant.id}
              type="button"
              variant="outline"
              disabled={quantity >= variant.stock}
              aria-label={t("eventCollections.sell.add_variant", { name: withVariant(name, variant.name), count: variant.stock })}
              onClick={() => cart.change(variant, 1)}
              className={cn("h-11 px-2 font-semibold", variant.stock === 0 && variant.name && "line-through", quantity > 0 && "border-primary bg-primary/10 disabled:opacity-100 dark:border-green-400 dark:bg-primary/40")}
            >
              <span className="truncate">{label}</span>{quantity > 0 && <span className="tabular-nums">· {quantity}</span>}
            </Button>
          );
        })}
      </div>
    </article>
  );
}
