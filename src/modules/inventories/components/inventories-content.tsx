"use client";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import type { SortDirection } from "@/components/data-table/types";
import { Eye, Plus } from "lucide-react";
import { useInventoriesContentState } from "../hooks/useInventoriesContentState";
import { getColumns } from "./inventory-columns";

export function InventoriesContent() {
  const s = useInventoriesContentState();
  const meta = s.data?.meta;
  const items = s.data?.data || [];

  return (
    <div className="space-y-6 min-w-0">
      <DataTable
        columns={getColumns(s.t, s.locale)}
        data={items}
        filters={s.dataTableFilters}
        searchPlaceholder={s.t("inventories.filters.search_placeholder")}
        loading={s.isLoading || s.isMutating}
        onSearchChange={(v) => s.setFilters((prev) => ({ ...prev, search: v, page: 1 }))}
        onRowClick={(item) => s.router.push(`/${s.locale}/inventory/${item.id}`)}
        actions={(item) => (
          <Button
            variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-primary"
            onClick={(e) => { e.stopPropagation(); s.router.push(`/${s.locale}/inventory/${item.id}`); }}
            title={s.t("inventories.actions.view_detail")}
            aria-label={`${s.t("inventories.actions.view_detail")}: ${item.attributes.name}`}
          >
            <Eye className="size-4" aria-hidden="true" />
          </Button>
        )}
        onEdit={s.canEdit ? s.handleEdit : undefined}
        onDelete={s.canDelete ? s.handleDelete : undefined}
        showConfirmOnDelete={true}
        onRefresh={s.refetch}
        pagination={meta ? {
          page: meta.current_page, pageSize: meta.per_page, total: meta.total,
          onPageChange: (page) => s.setFilters((prev) => ({ ...prev, page })),
          onPageSizeChange: (perPage) => s.setFilters((prev) => ({ ...prev, perPage, page: 1 })),
        } : undefined}
        onChangeChurch={(id) => s.setFilters((prev) => ({ ...prev, church_id: id ? Number(id) : undefined, page: 1 }))}
        sortOptions={[
          { value: "code", label: s.t("inventories.fields.code") },
          { value: "name", label: s.t("inventories.fields.name") },
          { value: "quantity", label: s.t("inventories.fields.quantity") },
          { value: "acquisition_value", label: s.t("inventories.fields.acquisition_value") },
          { value: "created_at", label: s.t("inventories.fields.created_at") },
        ]}
        sortKey={s.filters.sortBy}
        sortDirection={s.filters.sortOrder as SortDirection | undefined}
        onSortChange={(k, dir) => s.setFilters((prev) => ({ ...prev, sortBy: k || undefined, sortOrder: k ? dir : undefined }))}
        toolbar={s.canCreate ? (
          <Button onClick={() => s.router.push(`/${s.locale}/inventory/create`)}>
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            {s.t("inventories.actions.new_item")}
          </Button>
        ) : undefined}
        enableSelection={false} enableSorting={true} enableColumnOrdering enableColumnSizing
        storageKey="inventories-table" emptyMessage={s.t("inventories.filters.empty_message")}
      />
    </div>
  );
}
