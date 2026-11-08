"use client";

import { useMemo } from "react";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { handleGenericFilterChange } from "@/lib/utils";
import { getAttendanceColumns } from "./attendance-columns";
import { AttendanceFormDialog } from "./attendance-form-dialog";
import { useAttendancesContentState } from "../hooks/useAttendancesContentState";

export default function AttendancesContent() {
  const s = useAttendancesContentState();
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("edit_attendance");
  const canDelete = hasPermission("delete_attendance");

  const columns = useMemo(() => getAttendanceColumns(s.t), [s.t]);

  const filters: DataTableFilter[] = [
    {
      key: "service_id",
      label: s.t("attendances.table.service"),
      onChange: (value) => {
        handleGenericFilterChange("service_id", value === "all" ? undefined : Number(value), s.setFiltersData);
      },
      value: s.filtersData.service_id?.toString() ?? "all",
      options: [
        { label: s.t("common.all"), value: "all" },
        ...s.services.map((svc) => ({ label: svc.attributes.name, value: svc.id.toString() })),
      ],
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={s.attendances}
      searchKey="attributes.member"
      searchPlaceholder={s.t("attendances.table.search_placeholder")}
      filters={filters}
      loading={s.isLoading}
      onEdit={canEdit ? s.handleEdit : undefined}
      onDelete={canDelete ? s.handleDelete : undefined}
      onRefresh={s.refetch}
      pagination={{
        ...s.pagination,
        onPageChange: (page) => handleGenericFilterChange("page", page, s.setFiltersData),
        onPageSizeChange: (pageSize) => handleGenericFilterChange("perPage", pageSize, s.setFiltersData),
      }}
      onChangeChurch={(churchId) => handleGenericFilterChange("church_id", churchId, s.setFiltersData)}
      toolbar={
        <PermissionGuard permissions={["create_attendance"]}>
          <AttendanceFormDialog
            isOpen={s.isDialogOpen}
            onOpenChange={s.setIsDialogOpen}
            onBulkSubmit={s.handleBulkSubmit}
            onUpdateSubmit={s.handleUpdateSubmit}
            selected={s.selected}
            onReset={s.handleReset}
            services={s.services}
            events={s.events}
            isSubmitting={s.isLoading}
          />
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage={s.t("attendances.table.empty")}
      showConfirmOnDelete={true}
    />
  );
}
