"use client";

import { useMemo } from "react";
import { Check, X } from "lucide-react";
import { usePermissions } from "@/components/auth/permission-guard";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { useTestimonies, useTestimoniesMutations } from "../hooks/useTestimonies";
import { TestimonyCategory, TestimonyFilters, TestimonyStatus } from "../types";
import { createTestimonyColumns } from "./testimony-columns";

const SCHEMA = {
  status: { type: "string", defaultValue: "all" },
  category: { type: "string", defaultValue: "all" },
  church_id: { type: "number" },
} as const;
const STATUSES = ["pending", "approved", "rejected"] as const;
const CATEGORIES = ["healing", "provision", "salvation", "family", "answered_prayer", "other"] as const;

export default function TestimoniesContent() {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const urlState = useTableUrlState({ schema: SCHEMA, defaultPage: 1, defaultPageSize: 15, allowedPageSizes: [5, 10, 15, 25, 50] });

  const filtersData: TestimonyFilters = useMemo(() => ({
    search: urlState.search || undefined,
    status: urlState.filters.status !== "all" ? (urlState.filters.status as TestimonyStatus) : undefined,
    category: urlState.filters.category !== "all" ? (urlState.filters.category as TestimonyCategory) : undefined,
    church_id: urlState.filters.church_id,
    page: urlState.page,
    per_page: urlState.perPage,
  }), [urlState.search, urlState.filters, urlState.page, urlState.perPage]);

  const { data, isLoading, refetch } = useTestimonies(filtersData);
  const { moderate, destroy } = useTestimoniesMutations();
  const columns = useMemo(() => createTestimonyColumns(t), [t]);
  const canModerate = hasPermission(PERMISSIONS.TESTIMONIES.MODERATE);

  const filters: DataTableFilter[] = [
    { key: "status", label: t("testimonies.filters.status_label"), value: urlState.filters.status, onChange: (v) => urlState.setFilter("status", v),
      options: [{ label: t("testimonies.filters.all"), value: "all" }, ...STATUSES.map((s) => ({ label: t(`testimonies.status.${s}`), value: s }))] },
    { key: "category", label: t("testimonies.filters.category_label"), value: urlState.filters.category, onChange: (v) => urlState.setFilter("category", v),
      options: [{ label: t("testimonies.filters.all"), value: "all" }, ...CATEGORIES.map((c) => ({ label: t(`testimonies.categories.${c}`), value: c }))] },
  ];

  return (
    <DataTable
      columns={columns} data={data?.data ?? []} searchKey="attributes.title"
      searchPlaceholder={t("testimonies.filters.search_placeholder")}
      searchValue={urlState.search} onSearchChange={urlState.setSearch}
      filters={filters} onResetFilters={urlState.resetFilters} loading={isLoading} onRefresh={refetch}
      onDelete={hasPermission(PERMISSIONS.TESTIMONIES.DELETE) ? (id) => destroy.mutate(id) : undefined}
      churchValue={urlState.filters.church_id ?? null}
      onChangeChurch={(c) => urlState.setFilter("church_id", c ?? undefined)}
      pagination={{ page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
      actions={canModerate ? (item) => item.attributes.status !== "pending" ? null : (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-emerald-600" title={t("testimonies.actions.approve")} disabled={moderate.isPending} onClick={() => moderate.mutate({ id: item.id, action: "approve" })}><Check className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" title={t("testimonies.actions.reject")} disabled={moderate.isPending} onClick={() => moderate.mutate({ id: item.id, action: "reject" })}><X className="h-4 w-4" /></Button>
        </div>
      ) : undefined}
      enableSorting showConfirmOnDelete
      deleteConfirmTitle={t("testimonies.list.delete_title")}
      deleteConfirmDescription={t("testimonies.list.delete_description")}
      emptyMessage={t("testimonies.list.empty")}
    />
  );
}
