"use client";

import { useMemo } from "react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { handleGenericFilterChange } from "@/lib/utils";
import { AppointmentStatus, AppointmentType } from "@/modules/appointments/types";
import { createAppointmentColumns } from "./appointment-columns";
import { AppointmentsRowActions } from "./appointments-row-actions";
import { AppointmentsModals } from "./appointments-modals";
import { useAppointmentsContentState } from "../hooks/useAppointmentsContentState";

export default function AppointmentsContent() {
  const s = useAppointmentsContentState();
  const columns = useMemo(() => createAppointmentColumns(s.t, s.locale), [s.t, s.locale]);

  const filters: DataTableFilter[] = [
    {
      key: "status", label: s.t("appointments.filters.status_label"), value: s.filtersData.status ?? "all",
      onChange: (v) => handleGenericFilterChange("status", v === "all" ? undefined : v as AppointmentStatus, s.setFiltersData),
      options: [
        { label: s.t("appointments.filters.all"), value: "all" },
        ...(["pending", "confirmed", "completed", "cancelled", "rejected", "absent"] as const).map((st) => ({
          label: s.t(`appointments.status.${st}`), value: st,
        })),
      ],
    },
    {
      key: "type", label: s.t("appointments.filters.type_label"), value: s.filtersData.type ?? "all",
      onChange: (v) => handleGenericFilterChange("type", v === "all" ? undefined : v as AppointmentType, s.setFiltersData),
      options: [
        { label: s.t("appointments.filters.all"), value: "all" },
        { label: s.t("appointments.form.type_in_person"), value: "in_person" },
        { label: s.t("appointments.form.type_virtual"), value: "virtual" },
      ],
    },
  ];

  return (
    <>
      <DataTable
        columns={columns} data={s.appointments} searchKey="attributes.member.data.first_name"
        searchPlaceholder={s.t("appointments.filters.search_placeholder")} filters={filters} loading={s.isLoading}
        onDelete={s.canDelete ? (id) => s.destroy.mutate(id) : undefined} onRefresh={s.refetch}
        onRowClick={(row) => s.router.push(`/${s.locale}/appointments/${row.id}`)}
        pagination={{
          ...s.pagination,
          onPageChange: (p) => handleGenericFilterChange("page", p, s.setFiltersData),
          onPageSizeChange: (ps) => handleGenericFilterChange("perPage", ps, s.setFiltersData),
        }}
        toolbar={
          <div className="flex items-center gap-2">
            <PermissionGuard permissions={["view_appointment_categories"]}>
              <Button variant="outline" onClick={() => s.router.push(`/${s.locale}/appointments/categories`)} size="sm">
                {s.t("appointments.list.categories_button")}
              </Button>
            </PermissionGuard>
            <PermissionGuard permissions={["create_appointments"]}>
              <Button onClick={() => s.router.push(`/${s.locale}/appointments/new`)} size="sm">
                <Plus className="h-4 w-4 mr-1" />{s.t("appointments.list.new_button")}
              </Button>
            </PermissionGuard>
          </div>
        }
        actions={s.canEdit ? (appointment) => (
          <AppointmentsRowActions
            appointment={appointment} locale={s.locale} canEdit={s.canEdit}
            onOpenAssign={(a) => { s.setSelectedAppointment(a); s.setAssignOpen(true); }}
            onOpenReject={(a) => { s.setSelectedAppointment(a); s.setRejectOpen(true); }}
            onOpenAbsent={(a) => { s.setSelectedAppointment(a); s.setAbsentOpen(true); }}
            onOpenMeetingLink={(a) => { s.setSelectedAppointment(a); s.setMeetingLinkOpen(true); }}
            onConfirm={(id) => s.confirm.mutate(id)} t={s.t}
          />
        ) : undefined}
        enableSorting={true} showConfirmOnDelete={true}
        deleteConfirmTitle={s.t("appointments.list.delete_title")}
        deleteConfirmDescription={s.t("appointments.list.delete_description")}
        emptyMessage={s.t("appointments.list.empty")}
      />

      <AppointmentsModals
        selectedAppointment={s.selectedAppointment} assignOpen={s.assignOpen} setAssignOpen={s.setAssignOpen}
        rejectOpen={s.rejectOpen} setRejectOpen={s.setRejectOpen} absentOpen={s.absentOpen} setAbsentOpen={s.setAbsentOpen}
        meetingLinkOpen={s.meetingLinkOpen} setMeetingLinkOpen={s.setMeetingLinkOpen}
        onAssign={async (id, assignee_id) => { await s.assign.mutateAsync({ id, assignee_id }); }}
        onReject={async (id, reason) => { await s.reject.mutateAsync({ id, reason }); }}
        onAbsent={async (id, reason) => { await s.markAbsent.mutateAsync({ id, reason }); }}
        onMeetingLink={async (id, meeting_link) => { await s.updateMeetingLink.mutateAsync({ id, meeting_link }); }}
        isAssignPending={s.assign.isPending} isRejectPending={s.reject.isPending}
        isAbsentPending={s.markAbsent.isPending} isMeetingLinkPending={s.updateMeetingLink.isPending}
      />
    </>
  );
}
