import { useMemo, useState } from "react";
import { Filters, AttendanceResource, BulkCreateData, UpdateData } from "@/modules/attendances/types";
import { useAttendances } from "./useAttendancesQueries";
import { useAttendancesMutations } from "./useAttendancesMutations";
import { useServices } from "@/modules/services/hooks/useServicesQueries";
import { useEvents } from "@/modules/events/hooks/useEvents";
import { useTranslation } from "@/context/i18n-context";

export const useAttendancesContentState = () => {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<AttendanceResource | null>(null);

  const [filtersData, setFiltersData] = useState<Filters>({
    page: 1,
    perPage: 10,
  });

  const { data, isLoading, refetch } = useAttendances(filtersData);
  const attendances = useMemo(() => data?.data ?? [], [data]);
  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page ?? 1,
      pageSize: data?.meta?.per_page ?? 10,
      total: data?.meta?.total ?? 0,
    }),
    [data],
  );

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
    setFiltersData,
    attendances,
    pagination,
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

