import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { AppointmentFilters, AppointmentResource, AppointmentStatus, AppointmentType } from "@/modules/appointments/types";
import { useAppointments } from "./useAppointmentsQueries";
import { useAppointmentsMutations } from "./useAppointmentsMutations";
import { useTranslation } from "@/context/i18n-context";

const APPOINTMENTS_TABLE_SCHEMA = {
  status: { type: "string", defaultValue: "all" },
  type: { type: "string", defaultValue: "all" },
} as const;

export const useAppointmentsContentState = () => {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();

  const canEdit = hasPermission("edit_appointments");
  const canDelete = hasPermission("delete_appointments");

  const urlState = useTableUrlState({
    schema: APPOINTMENTS_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
    defaultSortKey: "scheduled_at",
    defaultSortDirection: "desc",
  });

  const filtersData: AppointmentFilters = useMemo(
    () => ({
      search: urlState.search || undefined,
      status: urlState.filters.status !== "all" ? (urlState.filters.status as AppointmentStatus) : undefined,
      type: urlState.filters.type !== "all" ? (urlState.filters.type as AppointmentType) : undefined,
      page: urlState.page,
      perPage: urlState.perPage,
      sort_by: (urlState.sortKey || "scheduled_at") as AppointmentFilters["sort_by"],
      sort_order: urlState.sortDirection,
    }),
    [urlState.search, urlState.filters.status, urlState.filters.type, urlState.page, urlState.perPage, urlState.sortKey, urlState.sortDirection],
  );

  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentResource | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [absentOpen, setAbsentOpen] = useState(false);
  const [meetingLinkOpen, setMeetingLinkOpen] = useState(false);

  const { data, isLoading, refetch } = useAppointments(filtersData);
  const appointments = useMemo(() => data?.data ?? [], [data]);
  const total = data?.meta?.total ?? 0;

  const { isLoading: isMutating, ...mutationOps } = useAppointmentsMutations();

  return {
    router, locale, t, canEdit, canDelete, filtersData, urlState,
    selectedAppointment, setSelectedAppointment, assignOpen, setAssignOpen,
    rejectOpen, setRejectOpen, absentOpen, setAbsentOpen, meetingLinkOpen,
    setMeetingLinkOpen, appointments, total, isLoading, isMutating, refetch, ...mutationOps,
  };
};
