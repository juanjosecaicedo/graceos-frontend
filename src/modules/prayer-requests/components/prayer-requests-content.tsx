"use client";

import { useMemo } from "react";
import { Plus, Settings2 } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import Link from "next/link";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";
import { createPrayerRequestColumns } from "./prayer-request-columns";
import { createPrayerRequestFilters } from "./prayer-request-filters";
import { PrayerRequestsStats } from "./prayer-requests-stats";
import { PrayerRequestsRowActions } from "./prayer-requests-row-actions";
import { PrayerRequestAnswerDialog } from "./prayer-request-answer-dialog";
import { usePrayerRequestsContentState } from "../hooks/usePrayerRequestsContentState";

export default function PrayerRequestsContent() {
  const s = usePrayerRequestsContentState();
  const { urlState } = s;
  const columns = useMemo(() => createPrayerRequestColumns(s.t, s.locale), [s.t, s.locale]);

  const filters = createPrayerRequestFilters(s.t, urlState);

  return (
    <div className="space-y-4">
      <PrayerRequestsStats />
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
          <div className="flex gap-2">
          <PermissionGuard permissions={[PERMISSIONS.PRAYER_REQUESTS.MODERATE]}>
            <Button asChild variant="outline" size="sm">
              <Link href={`/${s.locale}/prayer-requests/settings`}>
                <Settings2 className="h-4 w-4 mr-1" />{s.t("prayer_requests.settings.open_button")}
              </Link>
            </Button>
          </PermissionGuard>
          <PermissionGuard permissions={[PERMISSIONS.PRAYER_REQUESTS.CREATE]}>
            <Button onClick={() => s.router.push(`/${s.locale}/prayer-requests/create`)} size="sm">
              <Plus className="h-4 w-4 mr-1" />{s.t("prayer_requests.list.new_button")}
            </Button>
          </PermissionGuard>
          </div>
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
        onConfirm={async (id, data) => { await s.answer.mutateAsync({ id, ...data }); }}
      />
    </div>
  );
}
