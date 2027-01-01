"use client";

import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";
import type { ItemAttributes, ItemResource } from "../../types/inventory";
import { formatMoney } from "../../utils/format";
import { StockLabel } from "../stock-label";
import { VariantStock } from "./variant-stock";

/** Inventario en teléfono: con permiso, cada producto completo abre su edición. */
export function InventoryCards({ collectionId, items, canEdit }: { collectionId: string; items: ItemResource[]; canEdit: boolean }) {
  const { locale } = useTranslation();

  return (
    <ul className="divide-y overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 md:hidden">
      {items.map(({ id, attributes }) => (
        <li key={id}>
          {canEdit
            ? <Link href={`/${locale}/event-collections/${collectionId}/items/${id}/edit`} className="block hover:bg-muted/50"><Summary item={attributes} /></Link>
            : <Summary item={attributes} />}
        </li>
      ))}
    </ul>
  );
}

function Summary({ item }: { item: ItemAttributes }) {
  const { t, locale } = useTranslation();

  return (
    <div className="flex gap-3 px-4 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{item.name}</p>
        <p className="text-muted-foreground tabular-nums">
          {formatMoney(item.price, locale)}, {t("eventCollections.inventory.left_of", { left: item.left_units, entered: item.entered_units })}
        </p>
        <VariantStock variants={item.variants} />
      </div>
      <StockLabel item={item} className="font-semibold" />
    </div>
  );
}
