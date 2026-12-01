"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";
import { createSmallGroupColumns } from "./small-group-columns";
import { useSmallGroupsContentState } from "../hooks/useSmallGroupsContentState";

const CATEGORIES = ["general", "youth", "couples", "men", "women", "kids"] as const;
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

export default function SmallGroupsContent() {
  const s = useSmallGroupsContentState();
  const { urlState } = s;
  const columns = useMemo(() => createSmallGroupColumns(s.t), [s.t]);

  const filters: DataTableFilter[] = [
    {
      key: "category", label: s.t("small_groups.filters.category_label"), value: urlState.filters.category,
      onChange: (v) => urlState.setFilter("category", v),
      options: [{ label: s.t("small_groups.filters.all"), value: "all" }, ...CATEGORIES.map((c) => ({ label: s.t(`small_groups.categories.${c}`), value: c }))],
    },
    {
      key: "meeting_day", label: s.t("small_groups.filters.day_label"), value: urlState.filters.meeting_day,
      onChange: (v) => urlState.setFilter("meeting_day", v),
      options: [{ label: s.t("small_groups.filters.all"), value: "all" }, ...DAYS.map((d) => ({ label: s.t(`small_groups.days.${d}`), value: d }))],
    },
    {
      key: "status", label: s.t("small_groups.filters.status_label"), value: urlState.filters.status,
      onChange: (v) => urlState.setFilter("status", v),
      options: [
        { label: s.t("small_groups.filters.all"), value: "all" },
        { label: s.t("small_groups.status.active"), value: "active" },
        { label: s.t("small_groups.status.inactive"), value: "inactive" },
      ],
    },
  ];

  return (
    <DataTable
      columns={columns} data={s.smallGroups} searchKey="attributes.name"
      searchPlaceholder={s.t("small_groups.filters.search_placeholder")}
      searchValue={urlState.search} onSearchChange={urlState.setSearch}
      filters={filters} onResetFilters={urlState.resetFilters} loading={s.isLoading}
      onDelete={s.canDelete ? (id) => s.destroy.mutate(id) : undefined} onRefresh={s.refetch}
      onRowClick={(row) => s.router.push(`/${s.locale}/small-groups/${row.id}`)}
      churchValue={urlState.filters.church_id ?? null}
      onChangeChurch={(cId) => urlState.setFilter("church_id", cId ?? undefined)}
      pagination={{ page: urlState.page, pageSize: urlState.perPage, total: s.total, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.SMALL_GROUPS.CREATE]}>
          <Button onClick={() => s.router.push(`/${s.locale}/small-groups/create`)} size="sm">
            <Plus className="h-4 w-4 mr-1" />{s.t("small_groups.list.new_button")}
          </Button>
        </PermissionGuard>
      }
      enableSorting showConfirmOnDelete
      deleteConfirmTitle={s.t("small_groups.list.delete_title")}
      deleteConfirmDescription={s.t("small_groups.list.delete_description")}
      emptyMessage={s.t("small_groups.list.empty")}
    />
  );
}
