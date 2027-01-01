"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useCollectionAccess } from "../../hooks/useCollectionAccess";
import type { CollectionResource } from "../../types";
import type { ItemResource } from "../../types/inventory";
import { formatMoney } from "../../utils/format";
import { EmptyProducts } from "./empty-products";
import { InventoryCards } from "./inventory-cards";
import { InventoryTable } from "./inventory-table";
import { MovementForm } from "./movement-form";
import { MovementList } from "./movement-list";

export function InventoryTab({ collection, items }: { collection: CollectionResource; items: ItemResource[] }) {
  const { t, locale } = useTranslation();
  const { canCreate, canEdit } = useCollectionAccess(collection);
  const units = items.reduce((sum, { attributes }) => sum + attributes.available_stock, 0);
  const value = items.reduce((sum, { attributes }) => sum + attributes.available_stock * attributes.price, 0);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      {items.length === 0 ? <EmptyProducts collection={collection} /> : (
        <div className="flex min-w-0 flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground">
              <strong className="font-semibold text-foreground tabular-nums">{units === 1 ? t("eventCollections.inventory.units_one") : t("eventCollections.inventory.units_many", { count: units })}</strong>{" "}
              {t("eventCollections.inventory.worth", { amount: formatMoney(value, locale) })}
            </p>
            {canCreate && (
              <Button asChild className="h-11 w-full px-4 font-semibold sm:h-10 sm:w-auto">
                <Link href={`/${locale}/event-collections/${collection.id}/items/create`}>{t("eventCollections.inventory.new_item")}</Link>
              </Button>
            )}
          </div>
          <InventoryTable collectionId={collection.id} items={items} canEdit={canEdit} />
          <InventoryCards collectionId={collection.id} items={items} canEdit={canEdit} />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-6">
        {canEdit && items.length > 0 && <MovementForm collectionId={collection.id} items={items} />}
        <MovementList collectionId={collection.id} />
      </div>
    </div>
  );
}
