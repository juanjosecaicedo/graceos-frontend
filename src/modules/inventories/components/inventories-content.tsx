"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import type { SortDirection } from "@/components/data-table/types";
import { Eye, Plus } from "lucide-react";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useInventories } from "../hooks/useInventoriesQueries";
import { useInventoriesMutations } from "../hooks/useInventoriesMutations";
import { getColumns } from "./inventory-columns";
import { Filters, InventoryCondition, InventoryResource } from "../types";

const conditionsList: InventoryCondition[] = [
  "new",
  "used",
  "good",
  "repaired",
  "damaged",
  "out_of_service",
];

export function InventoriesContent() {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const { t, locale } = useTranslation();

  const [filters, setFilters] = useState<Filters>({
    condition: undefined,
    church_id: undefined,
    search: undefined,
    sortBy: undefined,
    sortOrder: undefined,
    page: 1,
    perPage: 15,
  });

  const { data, isLoading, refetch } = useInventories(filters);
  const { destroy, isLoading: isMutating } = useInventoriesMutations();

  const canCreate = hasPermission(PERMISSIONS.INVENTORY.CREATE);
  const canEdit = hasPermission(PERMISSIONS.INVENTORY.EDIT);
  const canDelete = hasPermission(PERMISSIONS.INVENTORY.DELETE);

  const handleEdit = (item: InventoryResource) => {
    router.push(`/inventory/${item.id}/edit`);
  };

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id);
  };

  const dataTableFilters: DataTableFilter[] = useMemo(
    () => [
      {
        key: "condition",
        label: t("inventories.filters.condition"),
        value: filters.condition || "all",
        onChange: (value) =>
          setFilters((prev) => ({
            ...prev,
            condition:
              value === "all" ? undefined : (value as InventoryCondition),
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
    ],
    [filters.condition, t],
  );

  const meta = data?.meta;
  const items = data?.data || [];

  return (
    <div className="space-y-6 min-w-0">
      <DataTable
        columns={getColumns(t, locale)}
        data={items}
        filters={dataTableFilters}
        searchPlaceholder={t("inventories.filters.search_placeholder")}
        loading={isLoading || isMutating}
        onSearchChange={(value) => {
          setFilters((prev) => ({ ...prev, search: value, page: 1 }));
        }}
        onRowClick={(item) => router.push(`/inventory/${item.id}`)}
        actions={(item) => (
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-primary"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/inventory/${item.id}`);
            }}
            title={t("inventories.actions.view_detail")}
            aria-label={`${t("inventories.actions.view_detail")}: ${item.attributes.name}`}
          >
            <Eye className="size-4" aria-hidden="true" />
          </Button>
        )}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        showConfirmOnDelete={true}
        onRefresh={refetch}
        pagination={
          meta
            ? {
                page: meta.current_page,
                pageSize: meta.per_page,
                total: meta.total,
                onPageChange: (page) =>
                  setFilters((prev) => ({ ...prev, page })),
                onPageSizeChange: (perPage) =>
                  setFilters((prev) => ({ ...prev, perPage, page: 1 })),
              }
            : undefined
        }
        onChangeChurch={(churchId) =>
          setFilters((prev) => ({
            ...prev,
            church_id: churchId ? Number(churchId) : undefined,
            page: 1,
          }))
        }
        sortOptions={[
          { value: "code", label: t("inventories.fields.code") },
          { value: "name", label: t("inventories.fields.name") },
          { value: "quantity", label: t("inventories.fields.quantity") },
          {
            value: "acquisition_value",
            label: t("inventories.fields.acquisition_value"),
          },
          { value: "created_at", label: t("inventories.fields.created_at") },
        ]}
        sortKey={filters.sortBy}
        sortDirection={filters.sortOrder as SortDirection | undefined}
        onSortChange={(key, direction) =>
          setFilters((prev) => ({
            ...prev,
            sortBy: key || undefined,
            sortOrder: key ? direction : undefined,
          }))
        }
        toolbar={
          canCreate ? (
            <Button onClick={() => router.push("/inventory/create")}>
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
              {t("inventories.actions.new_item")}
            </Button>
          ) : undefined
        }
        enableSelection={false}
        enableSorting={true}
        enableColumnOrdering
        enableColumnSizing
        storageKey="inventories-table"
        emptyMessage={t("inventories.filters.empty_message")}
      />
    </div>
  );
}
