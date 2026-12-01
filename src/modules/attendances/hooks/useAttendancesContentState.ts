import { useMemo, useState } from "react";
import { Filters, AttendanceResource, BulkCreateData, UpdateData } from "@/modules/attendances/types";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useAttendances } from "./useAttendancesQueries";
import { useAttendancesMutations } from "./useAttendancesMutations";
import { useServices } from "@/modules/services/hooks/useServicesQueries";
import { useEvents } from "@/modules/events/hooks/useEvents";
import { useTranslation } from "@/context/i18n-context";

const ATTENDANCES_TABLE_SCHEMA = {
  service_id: { type: "number" },
  church_id: { type: "number" },
} as const;

export const useAttendancesContentState = () => {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<AttendanceResource | null>(null);

  const urlState = useTableUrlState({
    schema: ATTENDANCES_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 10,
  });

  const filtersData: Filters = useMemo(
    () => ({
      search: urlState.search || undefined,
      service_id: urlState.filters.service_id,
      church_id: urlState.filters.church_id,
      page: urlState.page,
      perPage: urlState.perPage,
    }),
    [urlState.search, urlState.filters.service_id, urlState.filters.church_id, urlState.page, urlState.perPage],
  );

  const { data, isLoading, refetch } = useAttendances(filtersData);
  const attendances = useMemo(() => data?.data ?? [], [data]);
  const total = data?.meta?.total ?? 0;

  const { bulkCreate, update, destroy, isLoading: isMutationLoading } = useAttendancesMutations();

  const { data: servicesData } = useServices({ perPage: 100 }, { staleTime: 5 * 60 * 1000 });
  const services = useMemo(() => servicesData?.data ?? [], [servicesData]);

  const { data: eventsData } = useEvents({ per_page: 100 }, { staleTime: 5 * 60 * 1000 });
  const events = useMemo(() => eventsData?.data ?? [], [eventsData]);

  const handleBulkSubmit = async (formData: BulkCreateData) => {
    await bulkCreate.mutateAsync(formData);
    setIsDialogOpen(false);
    setSelected(null);
  };

  const handleUpdateSubmit = async (formData: UpdateData) => {
    await update.mutateAsync(formData);
    setIsDialogOpen(false);
    setSelected(null);
  };

  const handleEdit = (attendance: AttendanceResource) => {
    setSelected(attendance);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id);
  };

  const handleReset = () => {
    setSelected(null);
  };

  return {
    t,
    isDialogOpen,
    setIsDialogOpen,
    selected,
    filtersData,
    urlState,
    attendances,
    total,
    isLoading: isLoading || isMutationLoading,
    refetch,
    services,
    events,
    handleBulkSubmit,
    handleUpdateSubmit,
    handleEdit,
    handleDelete,
    handleReset,
  };
};

