"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GitFork, Plus, SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations";
import type { Filters } from "@/modules/churches/types";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { getChurchColumns } from "@/modules/churches/components/church-columns";
import { useTranslation } from "@/context/i18n-context";
import { useChurchesTableFilters } from "./useChurchesTableFilters";

const CHURCHES_TABLE_SCHEMA = {
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "active", "development", "inactive", "closed"] },
  type: { type: "string", defaultValue: "all", allowedValues: ["all", "church", "child_church", "cell", "preaching_point", "mission_field"] },
} as const;

export default function ChurchesContent() {
  const router = useRouter();
  const { t } = useTranslation();
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission(PERMISSIONS.CHURCHES.EDIT);
  const canDelete = permissions.hasPermission(PERMISSIONS.CHURCHES.DELETE);

  const urlState = useTableUrlState({ schema: CHURCHES_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const filtersData: Filters = useMemo(() => ({
    search: urlState.search,
    status: urlState.filters.status !== "all" ? urlState.filters.status : undefined,
    type: urlState.filters.type !== "all" ? urlState.filters.type : undefined,
    page: urlState.page,
    perPage: urlState.perPage,
  }), [urlState.search, urlState.filters.status, urlState.filters.type, urlState.page, urlState.perPage]);

  const { destroy } = useChurchesMutations();
  const { data: churchesData, isLoading, refetch } = useChurches(filtersData);
  const churches = useMemo(() => churchesData?.data || [], [churchesData]);
  const columns = useMemo(() => getChurchColumns(t), [t]);
  const filters = useChurchesTableFilters(
    urlState.filters.status,
    urlState.filters.type,
    (v) => urlState.setFilter("status", v),
    (v) => urlState.setFilter("type", v),
    t,
  );

  const handleDelete = async (id: number | string) => {
    await destroy.mutateAsync(id);
  };

  return (
    <DataTable
      columns={columns} data={churches} filters={filters}
      searchPlaceholder={t("churches.table.search_placeholder")}
      searchValue={urlState.search} onSearchChange={urlState.setSearch} onResetFilters={urlState.resetFilters}
      loading={isLoading}
      onEdit={canEdit ? (row) => router.push(`/churches/${row.id}/edit`) : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={refetch}
      showConfirmOnDelete enableSelection={false} enableSorting
      onRowClick={(item) => router.push(`/churches/${item.id}`)}
      timestamps
      pagination={{
        page: urlState.page, pageSize: urlState.perPage, total: churchesData?.meta?.total ?? 0,
        onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
      }}
      actions={canEdit ? (row) => (
        <div className="z-10">
          <Button
            variant="ghost" type="button" size="sm" aria-label={t("churches.form.config_title")}
            title={`${t("churches.form.config_title")} ${row.attributes.name}`}
            onClick={(e) => { e.stopPropagation(); router.push(`/churches/${row.id}/configuration`); }}
          >
            <SettingsIcon />
          </Button>
        </div>
      ) : undefined}
      toolbar={
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/churches/tree"><GitFork className="mr-2 h-4 w-4" />{t("churches.tree.btn_view_tree")}</Link>
          </Button>
          <PermissionGuard permissions={[PERMISSIONS.CHURCHES.CREATE]}>
            <Button asChild>
              <Link href="/churches/create"><Plus className="mr-2 h-4 w-4" />{t("churches.form.btn_new")}</Link>
            </Button>
          </PermissionGuard>
        </div>
      }
    />
  );
}
