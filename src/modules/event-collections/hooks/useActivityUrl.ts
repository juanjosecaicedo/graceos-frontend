import { useTableUrlState } from "@/hooks/use-table-url-state";
import { ORDER_STATUSES } from "../types/orders";

export const TABS = ["sell", "orders", "inventory", "activity"] as const;
export type CollectionTab = (typeof TABS)[number];
export const ACTIVITY_FILTERS = ["all", "debt", "contributions"] as const;
export type ActivityFilter = (typeof ACTIVITY_FILTERS)[number];

const PAGE_SIZE = 15;
const SCHEMA = {
  /** Vacía: la primera que la persona puede usar. */
  tab: { type: "string", defaultValue: "", allowedValues: ["", ...TABS] },
  filter: { type: "string", defaultValue: "all", allowedValues: ACTIVITY_FILTERS },
  orders: { type: "string", defaultValue: "reserved", allowedValues: ORDER_STATUSES },
} as const;
const OPTIONS = { schema: SCHEMA, defaultPageSize: PAGE_SIZE, allowedPageSizes: [PAGE_SIZE] };

/** Pestaña, filtro, búsqueda y página de un recaudo, guardados en la URL. */
export const useActivityUrl = () => useTableUrlState(OPTIONS);
