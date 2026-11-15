"use client";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { Eye, Plus } from "lucide-react";
import { useInventoriesContentState } from "../hooks/useInventoriesContentState";
import { getColumns } from "./inventory-columns";

export function InventoriesContent() {
  const s = useInventoriesContentState();
  const { urlState } = s;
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
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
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
          page: urlState.page, pageSize: urlState.perPage, total: meta.total,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        } : undefined}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(id) => urlState.setFilter("church_id", id)}
        sortOptions={[
          { value: "code", label: s.t("inventories.fields.code") },
          { value: "name", label: s.t("inventories.fields.name") },
          { value: "quantity", label: s.t("inventories.fields.quantity") },
          { value: "acquisition_value", label: s.t("inventories.fields.acquisition_value") },
          { value: "created_at", label: s.t("inventories.fields.created_at") },
        ]}
        sortKey={urlState.sortKey || undefined}
        sortDirection={urlState.sortKey ? urlState.sortDirection : undefined}
        onSortChange={(k, dir) => urlState.setSort(k, dir)}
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
