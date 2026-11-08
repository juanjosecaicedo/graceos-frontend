import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { AppointmentFilters, AppointmentResource } from "@/modules/appointments/types";
import { useAppointments } from "./useAppointmentsQueries";
import { useAppointmentsMutations } from "./useAppointmentsMutations";
import { useTranslation } from "@/context/i18n-context";

export const useAppointmentsContentState = () => {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();

  const canEdit = hasPermission("edit_appointments");
  const canDelete = hasPermission("delete_appointments");

  const [filtersData, setFiltersData] = useState<AppointmentFilters>({
    page: 1, perPage: 15, sort_by: "scheduled_at", sort_order: "desc",
  });

  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentResource | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [absentOpen, setAbsentOpen] = useState(false);
  const [meetingLinkOpen, setMeetingLinkOpen] = useState(false);

  const { data, isLoading, refetch } = useAppointments(filtersData);
  const appointments = useMemo(() => data?.data ?? [], [data]);
  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page ?? 1,
      pageSize: data?.meta?.per_page ?? 15,
      total: data?.meta?.total ?? 0,
    }),
    [data],
  );

  const { isLoading: isMutating, ...mutationOps } = useAppointmentsMutations();

  return {
    router, locale, t, canEdit, canDelete, filtersData, setFiltersData,
    selectedAppointment, setSelectedAppointment, assignOpen, setAssignOpen,
    rejectOpen, setRejectOpen, absentOpen, setAbsentOpen, meetingLinkOpen,
    setMeetingLinkOpen, appointments, pagination, isLoading, isMutating, refetch, ...mutationOps,
  };
};
