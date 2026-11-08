import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getServiceSchema, ServiceFormData } from "@/modules/services/validations";
import { Filters, ServiceResource } from "@/modules/services/types";
import { useServices } from "./useServicesQueries";
import { useServicesMutations } from "./useServicesMutations";
import { useTranslation } from "@/context/i18n-context";

export const useServicesContentState = () => {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<ServiceResource | null>(null);

  const [filtersData, setFiltersData] = useState<Filters>({
    search: "",
    page: 1,
    perPage: 10,
  });

  const { data, isLoading, refetch } = useServices(filtersData);
  const services = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page || 1,
      pageSize: data?.meta?.per_page || 10,
      total: data?.meta?.total || 0,
    }),
    [data],
  );

  const { create, update, destroy, isLoading: isMutationLoading } = useServicesMutations();

  const form = useForm<ServiceFormData>({
    resolver: zodResolver(getServiceSchema(t)),
  });

  const onSubmit = async (formData: ServiceFormData) => {
    if (!selected) {
      await create.mutateAsync(formData);
    } else {
      await update.mutateAsync({ id: selected.id, ...formData });
    }
    setIsDialogOpen(false);
    form.reset();
    setSelected(null);
  };

  const handleEdit = (service: ServiceResource) => {
    setSelected(service);
    setIsDialogOpen(true);
    form.reset({
      name: service.attributes.name,
      description: service.attributes.description ?? "",
      day: service.attributes.day,
      start_time: service.attributes.start_time,
      end_time: service.attributes.end_time,
      expected_attendees: service.attributes.expected_attendees ?? 0,
      church_id: service.attributes.church_id,
    });
  };

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id);
  };

  const handleReset = () => {
    setSelected(null);
    form.reset({});
  };

  return {
    t,
    isDialogOpen,
    setIsDialogOpen,
    selected,
    filtersData,
    setFiltersData,
    services,
    pagination,
    isLoading: isLoading || isMutationLoading,
    refetch,
    form,
    onSubmit,
    handleEdit,
    handleDelete,
    handleReset,
  };
};

