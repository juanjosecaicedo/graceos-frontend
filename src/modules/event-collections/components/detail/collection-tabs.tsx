"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { TABS, useActivityUrl, type CollectionTab } from "../../hooks/useActivityUrl";
import { useCart } from "../../hooks/useCart";
import { useCollectionAccess } from "../../hooks/useCollectionAccess";
import type { CollectionResource } from "../../types";
import type { ItemResource } from "../../types/inventory";
import { ActivityTab } from "../activity/activity-tab";
import { EmptyProducts } from "../inventory/empty-products";
import { InventoryTab } from "../inventory/inventory-tab";
import { OrdersTab } from "../orders/orders-tab";
import { SellTab } from "../sell/sell-tab";
import { ClosedNotice } from "./closed-notice";
import { CollectionHeader } from "./collection-header";

export function CollectionTabs({ collection, items }: { collection: CollectionResource; items: ItemResource[] }) {
  const { t } = useTranslation();
  const url = useActivityUrl();
  // Aquí y no en la pestaña: la venta en curso sigue al mirar el inventario.
  const cart = useCart(items);
  const { canCreate } = useCollectionAccess(collection);
  const { is_active, sells_in_app, open_orders_count } = collection.attributes;

  const tabs = TABS.filter((tab) => (tab === "sell" ? canCreate : tab !== "orders" || sells_in_app || open_orders_count > 0));
  const asked = url.filters.tab as CollectionTab;
  const current = tabs.includes(asked) ? asked : is_active ? tabs[0] : "activity";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 text-sm">
      <CollectionHeader collection={collection} onShowDebts={() => url.resetFilters({ tab: "activity", filter: "debt" })} />
      {!is_active && <ClosedNotice collection={collection.attributes} />}
      <Tabs value={current} onValueChange={(tab) => url.resetFilters({ tab })} className="gap-5">
        <div className="overflow-x-auto border-b">
          <TabsList variant="line" className="h-11! gap-4 p-0">
            {tabs.map((tab) => (
              <TabsTrigger key={tab} value={tab} className="px-1 font-semibold after:bottom-0! after:bg-primary">
                {t(`eventCollections.tabs.${tab}`)}
                {tab === "orders" && open_orders_count > 0 && <span className="text-muted-foreground tabular-nums">{open_orders_count}</span>}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="sell">
          {items.length === 0 ? <EmptyProducts collection={collection} /> : <SellTab collectionId={collection.id} items={items} cart={cart} />}
        </TabsContent>
        <TabsContent value="orders"><OrdersTab collection={collection} url={url} /></TabsContent>
        <TabsContent value="inventory"><InventoryTab collection={collection} items={items} /></TabsContent>
        <TabsContent value="activity"><ActivityTab collection={collection} url={url} /></TabsContent>
      </Tabs>
    </div>
  );
}
