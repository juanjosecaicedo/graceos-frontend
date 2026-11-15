import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useInventories } from "./useInventoriesQueries";
import { useInventoriesMutations } from "./useInventoriesMutations";
import { Filters, InventoryCondition, InventoryResource } from "../types";
import { DataTableFilter } from "@/components/data-table";

const conditionsList: InventoryCondition[] = [
  "new", "used", "good", "repaired", "damaged", "out_of_service",
];

const INVENTORIES_TABLE_SCHEMA = {
  condition: { type: "string", defaultValue: "all", allowedValues: ["all", ...conditionsList] },
  church_id: { type: "number" },
} as const;

export const useInventoriesContentState = () => {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const { t, locale } = useTranslation();

  const urlState = useTableUrlState({
    schema: INVENTORIES_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
  });

  const filters: Filters = useMemo(
    () => ({
      condition: urlState.filters.condition !== "all" ? (urlState.filters.condition as InventoryCondition) : undefined,
      church_id: urlState.filters.church_id,
      search: urlState.search || undefined,
      sortBy: urlState.sortKey || undefined,
      sortOrder: urlState.sortKey ? urlState.sortDirection : undefined,
      page: urlState.page,
      perPage: urlState.perPage,
    }),
    [
      urlState.filters.condition, urlState.filters.church_id, urlState.search,
      urlState.sortKey, urlState.sortDirection, urlState.page, urlState.perPage,
    ],
  );

  const { data, isLoading, refetch } = useInventories(filters);
  const { destroy, isLoading: isMutating } = useInventoriesMutations();

  const canCreate = hasPermission(PERMISSIONS.INVENTORY.CREATE);
  const canEdit = hasPermission(PERMISSIONS.INVENTORY.EDIT);
  const canDelete = hasPermission(PERMISSIONS.INVENTORY.DELETE);

  const handleEdit = (item: InventoryResource) => {
    router.push(`/${locale}/inventory/${item.id}/edit`);
  };

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id);
  };

  const dataTableFilters: DataTableFilter[] = useMemo(() => [
    {
      key: "condition",
      label: t("inventories.filters.condition"),
      value: urlState.filters.condition,
      onChange: (val: string) => urlState.setFilter("condition", val),
      options: [
        { label: t("inventories.conditions.all"), value: "all" },
        ...conditionsList.map((cond) => ({
          label: t(`inventories.conditions.${cond}`),
          value: cond,
        })),
      ],
    },
  ], [urlState, t]);

  return {
    router, t, locale, canCreate, canEdit, canDelete,
    urlState, data, isLoading, isMutating, refetch,
    dataTableFilters, handleEdit, handleDelete,
  };
};

