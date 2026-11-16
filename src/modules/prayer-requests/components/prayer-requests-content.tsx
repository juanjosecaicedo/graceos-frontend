"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";
import { createPrayerRequestColumns } from "./prayer-request-columns";
import { PrayerRequestsRowActions } from "./prayer-requests-row-actions";
import { PrayerRequestAnswerDialog } from "./prayer-request-answer-dialog";
import { usePrayerRequestsContentState } from "../hooks/usePrayerRequestsContentState";

export default function PrayerRequestsContent() {
  const s = usePrayerRequestsContentState();
  const { urlState } = s;
  const columns = useMemo(() => createPrayerRequestColumns(s.t, s.locale), [s.t, s.locale]);

  const filters: DataTableFilter[] = [
    {
      key: "status", label: s.t("prayer_requests.filters.status_label"), value: urlState.filters.status,
      onChange: (v) => urlState.setFilter("status", v),
      options: [
        { label: s.t("prayer_requests.filters.all"), value: "all" },
        ...(["active", "answered", "archived"] as const).map((st) => ({
          label: s.t(`prayer_requests.status.${st}`), value: st,
        })),
      ],
    },
    {
      key: "visibility", label: s.t("prayer_requests.filters.visibility_label"), value: urlState.filters.visibility,
      onChange: (v) => urlState.setFilter("visibility", v),
      options: [
        { label: s.t("prayer_requests.filters.all"), value: "all" },
        ...(["public", "pastoral_only", "anonymous"] as const).map((v) => ({
          label: s.t(`prayer_requests.visibility.${v}`), value: v,
        })),
      ],
    },
  ];

  return (
    <>
      <DataTable
        columns={columns} data={s.prayerRequests} searchKey="attributes.title"
        searchPlaceholder={s.t("prayer_requests.filters.search_placeholder")}
        searchValue={urlState.search} onSearchChange={urlState.setSearch}
        filters={filters} onResetFilters={urlState.resetFilters} loading={s.isLoading}
        onDelete={s.canDelete ? (id) => s.destroy.mutate(id) : undefined} onRefresh={s.refetch}
        onRowClick={(row) => s.router.push(`/${s.locale}/prayer-requests/${row.id}`)}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: s.total,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.PRAYER_REQUESTS.CREATE]}>
            <Button onClick={() => s.router.push(`/${s.locale}/prayer-requests/create`)} size="sm">
              <Plus className="h-4 w-4 mr-1" />{s.t("prayer_requests.list.new_button")}
            </Button>
          </PermissionGuard>
        }
        actions={(req) => (
          <PrayerRequestsRowActions
            request={req} locale={s.locale} canEdit={s.canEdit} canModerate={s.canModerate}
            onOpenAnswer={(r) => { s.setSelectedRequest(r); s.setAnswerOpen(true); }}
            onModerate={(id, action) => s.moderate.mutate({ id, action })} t={s.t}
          />
        )}
        enableSorting showConfirmOnDelete
        deleteConfirmTitle={s.t("prayer_requests.list.delete_title")}
        deleteConfirmDescription={s.t("prayer_requests.list.delete_description")}
        emptyMessage={s.t("prayer_requests.list.empty")}
      />

      <PrayerRequestAnswerDialog
        open={s.answerOpen} onOpenChange={s.setAnswerOpen}
        request={s.selectedRequest} isPending={s.answer.isPending}
        onConfirm={async (id, answered_note) => { await s.answer.mutateAsync({ id, answered_note }); }}
      />
    </>
  );
}
