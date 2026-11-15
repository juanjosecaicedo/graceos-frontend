import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { getServiceSchema, ServiceFormData } from "@/modules/services/validations";
import { Filters, ServiceResource } from "@/modules/services/types";
import { useServices } from "./useServicesQueries";
import { useServicesMutations } from "./useServicesMutations";
import { useTranslation } from "@/context/i18n-context";

const SERVICES_TABLE_SCHEMA = {
  day: { type: "string", defaultValue: "all", allowedValues: ["all", "1", "2", "3", "4", "5", "6", "7"] },
  church_id: { type: "number" },
} as const;

export const useServicesContentState = () => {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<ServiceResource | null>(null);
  const urlState = useTableUrlState({ schema: SERVICES_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 });

  const filtersData: Filters = useMemo(
    () => ({
      search: urlState.search,
      day: urlState.filters.day !== "all" ? Number(urlState.filters.day) : undefined,
      church_id: urlState.filters.church_id,
      page: urlState.page,
      perPage: urlState.perPage,
    }),
    [urlState.search, urlState.filters.day, urlState.filters.church_id, urlState.page, urlState.perPage],
  );

  const { data, isLoading, refetch } = useServices(filtersData);
  const services = useMemo(() => data?.data || [], [data]);
  const total = data?.meta?.total || 0;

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
    urlState,
    services,
    total,
    isLoading: isLoading || isMutationLoading,
    refetch,
    form,
    onSubmit,
    handleEdit,
    handleDelete,
    handleReset,
  };
};

