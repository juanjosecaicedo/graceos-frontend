"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { FilterButtons } from "@/modules/attendances/components/filter-buttons";
import { LoadError } from "@/modules/attendances/components/load-error";
import { ListPagination } from "@/modules/sermons/components/list-pagination";
import type { useActivityUrl } from "../../hooks/useActivityUrl";
import { useCollectionAccess } from "../../hooks/useCollectionAccess";
import { useCollectionOrders } from "../../hooks/useCollectionOrders";
import type { CollectionResource } from "../../types";
import { ORDER_STATUSES, type OrderStatus } from "../../types/orders";
import { SearchBox } from "../search-box";
import { OrderRow } from "./order-row";

/** Lo apartado desde la app: se busca por código o por persona y se entrega. */
export function OrdersTab({ collection, url }: { collection: CollectionResource; url: ReturnType<typeof useActivityUrl> }) {
  const { t } = useTranslation();
  const { canCreate, canVoid } = useCollectionAccess(collection);
  const { search, page, perPage, filters, setSearch, setFilter, setPage } = url;
  const status = filters.orders as OrderStatus;
  const { data, isError, isPlaceholderData, refetch } = useCollectionOrders(collection.id, { status, search: search || undefined, page, per_page: perPage });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <FilterButtons
          label={t("eventCollections.orders.filter_label")}
          options={ORDER_STATUSES.map((value) => ({ value, label: t(`eventCollections.orders.filters.${value}`) }))}
          value={status}
          onChange={(value) => setFilter("orders", value)}
        />
        <SearchBox label={t("eventCollections.orders.search")} value={search} onChange={setSearch} />
      </div>
      {isError && <LoadError message={t("eventCollections.orders.error")} onRetry={() => refetch()} />}
      {!data && !isError && <Skeleton className="h-72 rounded-xl" />}
      {data?.data.length === 0 && (
        <p className="py-4 text-muted-foreground">{t(search ? "eventCollections.orders.no_match" : `eventCollections.orders.empty.${status}`)}</p>
      )}
      {data && data.data.length > 0 && (
        <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10 aria-busy:opacity-60" aria-busy={isPlaceholderData}>
          {data.data.map((order) => <OrderRow key={order.id} order={order} canFulfill={canCreate} canCancel={canVoid} />)}
        </ul>
      )}
      {data && <ListPagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />}
    </div>
  );
}
