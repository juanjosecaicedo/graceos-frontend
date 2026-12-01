"use client";

import { useMemo, useState } from "react";
import { CalendarOff } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { DAYS_OF_WEEK } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { ServiceResource } from "../types";
import { getServiceColumns } from "./service-columns";
import { ServiceFormDialog } from "./service-form-dialog";
import { ServiceExceptionsDialog } from "./service-exceptions-dialog";
import { useServicesContentState } from "../hooks/useServicesContentState";

const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

export default function ServicesContent() {
  const state = useServicesContentState();
  const { urlState } = state;
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("edit_services");
  const canDelete = hasPermission("delete_services");
  const [exceptionsService, setExceptionsService] = useState<ServiceResource | null>(null);

  const columns = useMemo(() => getServiceColumns(state.t), [state.t]);

  const filters: DataTableFilter[] = [
    {
      key: "day",
      label: state.t("services.table.day"),
      onChange: (value: string) => urlState.setFilter("day", value),
      value: urlState.filters.day,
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
    <>
      <DataTable
        columns={columns}
        data={state.services}
        searchKey="attributes.name"
        searchPlaceholder={state.t("services.table.search_placeholder")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
        filters={filters}
        loading={state.isLoading}
        onEdit={canEdit ? state.handleEdit : undefined}
        onDelete={canDelete ? state.handleDelete : undefined}
        onRefresh={state.refetch}
        actions={(service) => (
          <Button
            variant="ghost" size="sm"
            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-amber-600"
            onClick={(e) => { e.stopPropagation(); setExceptionsService(service); }}
            title={state.t("services.exceptions.button_tooltip")}
          >
            <CalendarOff className="size-3.5" />
            <span className="hidden sm:inline">{state.t("services.exceptions.button")}</span>
          </Button>
        )}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: state.total,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(id) => urlState.setFilter("church_id", id)}
        toolbar={
          <PermissionGuard permissions={["create_services"]}>
            <ServiceFormDialog
              isOpen={state.isDialogOpen} onOpenChange={state.setIsDialogOpen}
              form={state.form} onSubmit={state.onSubmit}
              selected={state.selected} onReset={state.handleReset}
            />
          </PermissionGuard>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage={state.t("services.table.empty")}
        showConfirmOnDelete={true}
        timestamps
      />
      <ServiceExceptionsDialog
        service={exceptionsService}
        open={Boolean(exceptionsService)}
        onOpenChange={(open) => { if (!open) setExceptionsService(null); }}
      />
    </>
  );
}
