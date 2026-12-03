import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { testimoniesApi } from "../api-client/testimonies";
import { TestimonyFilters, TestimonyModerateAction, TestimonyResource, testimonyKeys } from "../types";

export const useTestimonies = (filters: TestimonyFilters = {}) =>
  useQuery({ queryKey: testimonyKeys.list(filters), queryFn: () => testimoniesApi.index(filters), staleTime: 60000 });

export const useTestimoniesMutations = () => {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const invalidate = () => qc.invalidateQueries({ queryKey: testimonyKeys.lists() });

  const moderate = useMutation<{ data: TestimonyResource }, ApiError, { id: string | number; action: TestimonyModerateAction }>({
    mutationFn: ({ id, action }) => testimoniesApi.moderate(id, action),
    onError: (e) => toast.error(t("testimonies.messages.moderate_error"), { description: e.message }),
    onSuccess: (_r, v) => { toast.success(t(`testimonies.messages.moderate_${v.action}_success`)); invalidate(); },
  });
  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => testimoniesApi.delete(id),
    onError: (e) => toast.error(t("testimonies.messages.delete_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("testimonies.messages.delete_success")); invalidate(); },
  });

  return { moderate, destroy };
};
