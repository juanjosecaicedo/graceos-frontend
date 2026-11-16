"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";
import { createReadingPlanColumns } from "./reading-plan-columns";
import { useReadingPlansContentState } from "../hooks/useReadingPlansContentState";

const CATEGORIES = ["devotional", "bible_book", "topical", "new_believer"] as const;

export default function ReadingPlansContent() {
  const s = useReadingPlansContentState();
  const { urlState } = s;
  const columns = useMemo(() => createReadingPlanColumns(s.t), [s.t]);

  const filters: DataTableFilter[] = [
    {
      key: "category", label: s.t("reading_plans.filters.category_label"), value: urlState.filters.category,
      onChange: (v) => urlState.setFilter("category", v),
      options: [{ label: s.t("reading_plans.filters.all"), value: "all" }, ...CATEGORIES.map((c) => ({ label: s.t(`reading_plans.categories.${c}`), value: c }))],
    },
    {
      key: "is_published", label: s.t("reading_plans.filters.status_label"), value: urlState.filters.is_published,
      onChange: (v) => urlState.setFilter("is_published", v),
      options: [
        { label: s.t("reading_plans.filters.all"), value: "all" },
        { label: s.t("reading_plans.status.published"), value: "1" },
        { label: s.t("reading_plans.status.draft"), value: "0" },
      ],
    },
  ];

  return (
    <DataTable
      columns={columns} data={s.plans} searchKey="attributes.title"
      searchPlaceholder={s.t("reading_plans.filters.search_placeholder")}
      searchValue={urlState.search} onSearchChange={urlState.setSearch}
      filters={filters} onResetFilters={urlState.resetFilters} loading={s.isLoading}
      onDelete={s.canDelete ? (id) => s.destroy.mutate(id) : undefined} onRefresh={s.refetch}
      onRowClick={(row) => s.router.push(`/${s.locale}/reading-plans/${row.id}`)}
      churchValue={urlState.filters.church_id ?? null}
      onChangeChurch={(cId) => urlState.setFilter("church_id", cId ?? undefined)}
      pagination={{ page: urlState.page, pageSize: urlState.perPage, total: s.total, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.READING_PLANS.CREATE]}>
          <Button onClick={() => s.router.push(`/${s.locale}/reading-plans/create`)} size="sm">
            <Plus className="h-4 w-4 mr-1" />{s.t("reading_plans.list.new_button")}
          </Button>
        </PermissionGuard>
      }
      enableSorting showConfirmOnDelete
      deleteConfirmTitle={s.t("reading_plans.list.delete_title")}
      deleteConfirmDescription={s.t("reading_plans.list.delete_description")}
      emptyMessage={s.t("reading_plans.list.empty")}
    />
  );
}
