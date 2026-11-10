"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GitFork, Plus, SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations";
import type { Filters } from "@/modules/churches/types";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { getChurchColumns } from "@/modules/churches/components/church-columns";
import { useTranslation } from "@/context/i18n-context";
import { useChurchesTableFilters } from "./useChurchesTableFilters";

export default function ChurchesContent() {
  const router = useRouter();
  const { t } = useTranslation();
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission(PERMISSIONS.CHURCHES.EDIT);
  const canDelete = permissions.hasPermission(PERMISSIONS.CHURCHES.DELETE);

  const [filtersData, setFiltersData] = useState<Filters>({ search: "", page: 1, perPage: 10 });
  const { destroy } = useChurchesMutations();
  const { data: churchesData, isLoading } = useChurches(filtersData);
  const churches = useMemo(() => churchesData?.data || [], [churchesData]);
  const columns = useMemo(() => getChurchColumns(t), [t]);
  const filters = useChurchesTableFilters(filtersData, setFiltersData, t);

  const handleDelete = async (id: number | string) => {
    await destroy.mutateAsync(id);
  };

  return (
    <DataTable
      columns={columns}
      data={churches}
      filters={filters}
      searchPlaceholder={t("churches.table.search_placeholder")}
      onSearchChange={(value) => setFiltersData((prev) => ({ ...prev, search: value, page: 1 }))}
      loading={isLoading}
      onEdit={canEdit ? (row) => router.push(`/churches/${row.id}/edit`) : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={() => setFiltersData((prev) => ({ ...prev }))}
      showConfirmOnDelete
      enableSelection={false}
      enableSorting
      onRowClick={(item) => router.push(`/churches/${item.id}`)}
      timestamps
      pagination={{
        page: filtersData.page ?? 1,
        pageSize: filtersData.perPage ?? 10,
        total: churchesData?.meta?.total ?? 0,
        onPageChange: (page) => setFiltersData((prev) => ({ ...prev, page })),
        onPageSizeChange: (perPage) => setFiltersData((prev) => ({ ...prev, perPage, page: 1 })),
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
