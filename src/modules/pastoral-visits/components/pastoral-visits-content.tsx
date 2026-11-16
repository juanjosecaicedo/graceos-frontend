"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { usePastoralVisits, usePastoralVisitsMutations } from "../hooks/usePastoralVisits";
import { PastoralVisitFilters, PastoralVisitResource, VisitReason, VisitStatus } from "../types";
import { CompleteVisitDialog } from "./complete-visit-dialog";
import { createPastoralVisitColumns } from "./pastoral-visit-columns";

const SCHEMA = {
  status: { type: "string", defaultValue: "all" },
  reason: { type: "string", defaultValue: "all" },
  church_id: { type: "number" },
} as const;
const STATUSES = ["pending", "scheduled", "completed", "cancelled"] as const;
const REASONS = ["absence_alert", "new_member", "illness", "bereavement", "requested", "other"] as const;

export default function PastoralVisitsContent() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const [selected, setSelected] = useState<PastoralVisitResource | null>(null);
  const urlState = useTableUrlState({ schema: SCHEMA, defaultPage: 1, defaultPageSize: 15, allowedPageSizes: [5, 10, 15, 25, 50] });

  const filtersData: PastoralVisitFilters = useMemo(() => ({
    status: urlState.filters.status !== "all" ? (urlState.filters.status as VisitStatus) : undefined,
    reason: urlState.filters.reason !== "all" ? (urlState.filters.reason as VisitReason) : undefined,
    church_id: urlState.filters.church_id,
    page: urlState.page,
    per_page: urlState.perPage,
  }), [urlState.filters, urlState.page, urlState.perPage]);

  const { data, isLoading, refetch } = usePastoralVisits(filtersData);
  const { destroy, complete } = usePastoralVisitsMutations();
  const columns = useMemo(() => createPastoralVisitColumns(t, locale), [t, locale]);
  const canEdit = hasPermission(PERMISSIONS.PASTORAL_VISITS.EDIT);

  const filters: DataTableFilter[] = [
    { key: "status", label: t("pastoral_visits.filters.status_label"), value: urlState.filters.status, onChange: (v) => urlState.setFilter("status", v),
      options: [{ label: t("pastoral_visits.filters.all"), value: "all" }, ...STATUSES.map((s) => ({ label: t(`pastoral_visits.status.${s}`), value: s }))] },
    { key: "reason", label: t("pastoral_visits.filters.reason_label"), value: urlState.filters.reason, onChange: (v) => urlState.setFilter("reason", v),
      options: [{ label: t("pastoral_visits.filters.all"), value: "all" }, ...REASONS.map((r) => ({ label: t(`pastoral_visits.reasons.${r}`), value: r }))] },
  ];

  return (
    <>
      <DataTable
        columns={columns} data={data?.data ?? []} searchKey="attributes.member"
        searchValue="" onSearchChange={() => undefined}
        filters={filters} onResetFilters={urlState.resetFilters} loading={isLoading} onRefresh={refetch}
        onDelete={hasPermission(PERMISSIONS.PASTORAL_VISITS.DELETE) ? (id) => destroy.mutate(id) : undefined}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(c) => urlState.setFilter("church_id", c ?? undefined)}
        pagination={{ page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
        actions={canEdit ? (v) => v.attributes.status === "completed" || v.attributes.status === "cancelled" ? null : (
          <Button variant="ghost" size="icon" className="h-8 w-8 text-emerald-600" title={t("pastoral_visits.actions.complete")} onClick={() => setSelected(v)}>
            <CheckCircle2 className="h-4 w-4" />
          </Button>
        ) : undefined}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.PASTORAL_VISITS.CREATE]}>
            <Button size="sm" onClick={() => router.push(`/${locale}/pastoral-visits/create`)}><Plus className="h-4 w-4 mr-1" />{t("pastoral_visits.list.new_button")}</Button>
          </PermissionGuard>
        }
        enableSorting showConfirmOnDelete
        deleteConfirmTitle={t("pastoral_visits.list.delete_title")}
        deleteConfirmDescription={t("pastoral_visits.list.delete_description")}
        emptyMessage={t("pastoral_visits.list.empty")}
      />
      <CompleteVisitDialog
        open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)} isPending={complete.isPending}
        onConfirm={async (d) => { if (selected) await complete.mutateAsync({ id: selected.id, ...d }); }}
      />
    </>
  );
}
