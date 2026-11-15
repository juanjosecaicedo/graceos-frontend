"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { DataTable } from "@/components/data-table";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useDistricts } from "@/modules/districts/hooks/useDistrictsQueries";
import { Filters, DistrictResource } from "@/modules/districts/types";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { useDistrictsMutations } from "@/modules/districts/hooks/useDistrictsMutations";
import { DistrictFormData, DistrictFormDialog } from "./components/DistrictFormDialog";

const DISTRICTS_TABLE_SCHEMA = {} as const;

export default function DistrictsPage() {
  const { t } = useTranslation();
  const urlState = useTableUrlState({ schema: DISTRICTS_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const filtersData: Filters = useMemo(
    () => ({ search: urlState.search, page: urlState.page, perPage: urlState.perPage }),
    [urlState.search, urlState.page, urlState.perPage],
  );
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission(PERMISSIONS.DISTRICTS.EDIT);
  const canDelete = permissions.hasPermission(PERMISSIONS.DISTRICTS.DELETE);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictResource | null>(null);

  const form = useForm<DistrictFormData>({ defaultValues: { name: "", description: "" } });
  const { create, update, destroy, isLoading: mutationLoading } = useDistrictsMutations();
  const { data: districtsData, isLoading } = useDistricts(filtersData);
  const districts = useMemo(() => districtsData?.data || [], [districtsData]);

  const columns: ColumnDef<DistrictResource>[] = useMemo(() => [
    { accessorFn: (row) => row.attributes.name, id: "name", header: t("districts.columns.name") },
    {
      accessorFn: (row) => row.attributes.description,
      id: "description",
      header: t("districts.columns.description"),
      cell: ({ row }) => <div>{row.original.attributes.description}</div>,
    },
  ], [t]);

  const handleEdit = (district: DistrictResource) => {
    setSelectedDistrict(district);
    setIsDialogOpen(true);
    form.reset({ name: district.attributes.name, description: district.attributes.description || "" });
  };

  const handleSubmit = async (data: DistrictFormData) => {
    try {
      if (selectedDistrict) await update.mutateAsync({ id: selectedDistrict.id, ...data });
      else await create.mutateAsync(data);
      form.reset();
      setIsDialogOpen(false);
      setSelectedDistrict(null);
    } catch (e) { console.error(e); }
  };

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DISTRICTS.VIEW}
      breadcrumbs={[{ label: t("districts.page.breadcrumb") }]}
      title={t("districts.page.title")}
      description={t("districts.page.description")}
    >
      <DataTable
        columns={columns} data={districts}
        searchPlaceholder={t("districts.page.search_placeholder")}
        searchValue={urlState.search} onSearchChange={urlState.setSearch}
        filters={[]} onResetFilters={urlState.resetFilters}
        loading={mutationLoading || isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? async (id) => { await destroy.mutateAsync(id).catch(console.error); } : undefined}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: districtsData?.meta?.total ?? 0,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        showConfirmOnDelete timestamps
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.DISTRICTS.CREATE]}>
            <DistrictFormDialog
              open={isDialogOpen} onOpenChange={setIsDialogOpen} selectedDistrict={selectedDistrict}
              form={form} onSubmit={handleSubmit} t={t}
              onOpenCreate={() => { setSelectedDistrict(null); form.reset({ name: "", description: "" }); }}
            />
          </PermissionGuard>
        }
      />
    </LayoutPage>
  );
}
