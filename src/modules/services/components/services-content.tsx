"use client";

import { useMemo, useState } from "react";
import { CalendarOff } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { ServiceResource } from "../types";
import { getServiceColumns } from "./service-columns";
import { ServiceFormDialog } from "./service-form-dialog";
import { ServiceExceptionsDialog } from "./service-exceptions-dialog";
import { useServicesContentState } from "../hooks/useServicesContentState";
import { useServiceTableFilters } from "../hooks/useServiceTableFilters";

export default function ServicesContent() {
  const state = useServicesContentState();
  const { urlState } = state;
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("edit_services");
  const canDelete = hasPermission("delete_services");
  const [exceptionsService, setExceptionsService] = useState<ServiceResource | null>(null);

  const columns = useMemo(() => getServiceColumns(state.t), [state.t]);
  const filters = useServiceTableFilters({
    day: urlState.filters.day,
    targetAudience: urlState.filters.target_audience,
    onChangeDay: (value) => urlState.setFilter("day", value),
    onChangeTargetAudience: (value) => urlState.setFilter("target_audience", value),
    t: state.t,
  });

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
