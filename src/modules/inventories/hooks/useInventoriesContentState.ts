import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useInventories } from "./useInventoriesQueries";
import { useInventoriesMutations } from "./useInventoriesMutations";
import { Filters, InventoryCondition, InventoryResource } from "../types";
import { DataTableFilter } from "@/components/data-table";

const conditionsList: InventoryCondition[] = [
  "new", "used", "good", "repaired", "damaged", "out_of_service",
];

export const useInventoriesContentState = () => {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const { t, locale } = useTranslation();

  const [filters, setFilters] = useState<Filters>({
    condition: undefined, church_id: undefined, search: undefined,
    sortBy: undefined, sortOrder: undefined, page: 1, perPage: 15,
  });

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
      value: filters.condition || "all",
      onChange: (val) => setFilters((prev) => ({
        ...prev,
        condition: val === "all" ? undefined : (val as InventoryCondition),
        page: 1,
      })),
      options: [
        { label: t("inventories.conditions.all"), value: "all" },
        ...conditionsList.map((cond) => ({
          label: t(`inventories.conditions.${cond}`),
          value: cond,
        })),
      ],
    },
  ], [filters.condition, t]);

  return {
    router, t, locale, canCreate, canEdit, canDelete,
    filters, setFilters, data, isLoading, isMutating, refetch,
    dataTableFilters, handleEdit, handleDelete,
  };
};

