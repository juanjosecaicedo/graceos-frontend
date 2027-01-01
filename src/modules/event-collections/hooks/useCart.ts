import { useState } from "react";
import type { ItemResource, ItemVariant } from "../types/inventory";

export interface CartLine {
  item: ItemResource;
  variant: ItemVariant;
  quantity: number;
}

export type Cart = ReturnType<typeof useCart>;

/** La venta en curso. Si otra persona vende mientras tanto, nunca pide más de lo que queda. */
export function useCart(items: ItemResource[]) {
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  const lines: CartLine[] = items.flatMap((item) =>
    item.attributes.variants.flatMap((variant) => {
      const quantity = Math.min(quantities[variant.id] ?? 0, variant.stock);
      return quantity > 0 ? [{ item, variant, quantity }] : [];
    }),
  );

  const change = (variant: ItemVariant, step: 1 | -1) =>
    setQuantities((current) => {
      const quantity = Math.min(current[variant.id] ?? 0, variant.stock) + step;
      return { ...current, [variant.id]: Math.min(Math.max(quantity, 0), variant.stock) };
    });

  return {
    lines,
    change,
    clear: () => setQuantities({}),
    quantityOf: (variantId: number) => lines.find(({ variant }) => variant.id === variantId)?.quantity ?? 0,
    units: lines.reduce((sum, { quantity }) => sum + quantity, 0),
    total: lines.reduce((sum, { item, quantity }) => sum + item.attributes.price * quantity, 0),
  };
}
