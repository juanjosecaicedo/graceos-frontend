"use client";

import { useMemo } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { DAYS_OF_WEEK, handleGenericFilterChange } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { getServiceColumns } from "./service-columns";
import { ServiceFormDialog } from "./service-form-dialog";
import { useServicesContentState } from "../hooks/useServicesContentState";

const DAY_KEYS = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
] as const;

export default function ServicesContent() {
  const state = useServicesContentState();
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("edit_services");
  const canDelete = hasPermission("delete_services");

  const columns = useMemo(() => getServiceColumns(state.t), [state.t]);

  const filters: DataTableFilter[] = [
    {
      key: "day",
      label: state.t("services.table.day"),
      onChange: (value) => {
        handleGenericFilterChange("day", value === "all" ? undefined : Number(value), state.setFiltersData);
      },
      value: state.filtersData.day?.toString() ?? "all",
      options: [
        { label: state.t("common.all"), value: "all" },
        ...DAYS_OF_WEEK.map((day) => ({
          label: state.t(`common.days.${DAY_KEYS[day.value - 1] ?? "monday"}`),
          value: day.value.toString(),
        })),
      ],
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={state.services}
      searchKey="attributes.name"
      searchPlaceholder={state.t("services.table.search_placeholder")}
      filters={filters}
      loading={state.isLoading}
      onEdit={canEdit ? state.handleEdit : undefined}
      onDelete={canDelete ? state.handleDelete : undefined}
      onRefresh={state.refetch}
      pagination={{
        ...state.pagination,
        onPageChange: (p) => handleGenericFilterChange("page", p, state.setFiltersData),
        onPageSizeChange: (ps) => handleGenericFilterChange("perPage", ps, state.setFiltersData),
      }}
      onChangeChurch={(id) => handleGenericFilterChange("church_id", id, state.setFiltersData)}
      toolbar={
        <PermissionGuard permissions={["create_services"]}>
          <ServiceFormDialog
            isOpen={state.isDialogOpen}
            onOpenChange={state.setIsDialogOpen}
            form={state.form}
            onSubmit={state.onSubmit}
            selected={state.selected}
            onReset={state.handleReset}
          />
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage={state.t("services.table.empty")}
      showConfirmOnDelete={true}
      timestamps
    />
  );
}
