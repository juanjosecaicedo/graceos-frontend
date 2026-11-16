"use client";

import { useMemo } from "react";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { getAttendanceColumns } from "./attendance-columns";
import { AttendanceFormDialog } from "./attendance-form-dialog";
import { AttendanceQrCheckinDialog } from "./attendance-qr-checkin-dialog";
import { useAttendancesContentState } from "../hooks/useAttendancesContentState";

export default function AttendancesContent() {
  const s = useAttendancesContentState();
  const { urlState } = s;
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("edit_attendance");
  const canDelete = hasPermission("delete_attendance");

  const columns = useMemo(() => getAttendanceColumns(s.t), [s.t]);

  const filters: DataTableFilter[] = [
    {
      key: "service_id",
      label: s.t("attendances.table.service"),
      onChange: (value) => {
        urlState.setFilter("service_id", value === "all" ? undefined : Number(value));
      },
      value: urlState.filters.service_id?.toString() ?? "all",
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
      searchValue={urlState.search}
      onSearchChange={urlState.setSearch}
      filters={filters}
      onResetFilters={urlState.resetFilters}
      loading={s.isLoading}
      onEdit={canEdit ? s.handleEdit : undefined}
      onDelete={canDelete ? s.handleDelete : undefined}
      onRefresh={s.refetch}
      pagination={{
        page: urlState.page,
        pageSize: urlState.perPage,
        total: s.total,
        onPageChange: urlState.setPage,
        onPageSizeChange: urlState.setPageSize,
      }}
      churchValue={urlState.filters.church_id ?? null}
      onChangeChurch={(churchId) => urlState.setFilter("church_id", churchId ?? undefined)}
      toolbar={
        <PermissionGuard permissions={["create_attendance"]}>
          <div className="flex items-center gap-2">
            <AttendanceQrCheckinDialog services={s.services} events={s.events} />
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
          </div>
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage={s.t("attendances.table.empty")}
      showConfirmOnDelete={true}
    />
  );
}
