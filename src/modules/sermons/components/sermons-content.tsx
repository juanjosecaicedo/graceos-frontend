"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { useSermons, useSermonsMutations } from "../hooks/useSermons";
import { SermonFilters } from "../types";
import { createSermonColumns } from "./sermon-columns";

const SCHEMA = {
  is_published: { type: "string", defaultValue: "all" },
  church_id: { type: "number" },
} as const;

export default function SermonsContent() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const urlState = useTableUrlState({ schema: SCHEMA, defaultPage: 1, defaultPageSize: 15, allowedPageSizes: [5, 10, 15, 25, 50] });

  const filtersData: SermonFilters = useMemo(() => ({
    search: urlState.search || undefined,
    is_published: urlState.filters.is_published !== "all" ? urlState.filters.is_published : undefined,
    church_id: urlState.filters.church_id,
    page: urlState.page,
    per_page: urlState.perPage,
  }), [urlState.search, urlState.filters, urlState.page, urlState.perPage]);

  const { data, isLoading, refetch } = useSermons(filtersData);
  const { destroy } = useSermonsMutations();
  const columns = useMemo(() => createSermonColumns(t, locale), [t, locale]);

  const filters: DataTableFilter[] = [{
    key: "is_published", label: t("sermons.filters.status_label"), value: urlState.filters.is_published,
    onChange: (v) => urlState.setFilter("is_published", v),
    options: [
      { label: t("sermons.filters.all"), value: "all" },
      { label: t("sermons.status.published"), value: "1" },
      { label: t("sermons.status.draft"), value: "0" },
    ],
  }];

  return (
    <DataTable
      columns={columns} data={data?.data ?? []} searchKey="attributes.title"
      searchPlaceholder={t("sermons.filters.search_placeholder")}
      searchValue={urlState.search} onSearchChange={urlState.setSearch}
      filters={filters} onResetFilters={urlState.resetFilters} loading={isLoading} onRefresh={refetch}
      onDelete={hasPermission(PERMISSIONS.SERMONS.DELETE) ? (id) => destroy.mutate(id) : undefined}
      onRowClick={(row) => router.push(`/${locale}/sermons/${row.id}`)}
      churchValue={urlState.filters.church_id ?? null}
      onChangeChurch={(c) => urlState.setFilter("church_id", c ?? undefined)}
      pagination={{ page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.SERMONS.CREATE]}>
          <Button size="sm" onClick={() => router.push(`/${locale}/sermons/create`)}><Plus className="h-4 w-4 mr-1" />{t("sermons.list.new_button")}</Button>
        </PermissionGuard>
      }
      enableSorting showConfirmOnDelete
      deleteConfirmTitle={t("sermons.list.delete_title")}
      deleteConfirmDescription={t("sermons.list.delete_description")}
      emptyMessage={t("sermons.list.empty")}
    />
  );
}
