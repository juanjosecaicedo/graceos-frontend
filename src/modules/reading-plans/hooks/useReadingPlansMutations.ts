import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { readingPlansApi } from "../api-client/reading-plans";
import {
  CreateReadingPlanData, CreateReadingPlanDayData,
  ReadingPlanDayResource, ReadingPlanResource,
  UpdateReadingPlanData, readingPlanKeys,
} from "../types";

export const useReadingPlansMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidate = (id?: string | number) => {
    if (id !== undefined) queryClient.invalidateQueries({ queryKey: readingPlanKeys.detail(id) });
    queryClient.invalidateQueries({ queryKey: readingPlanKeys.lists() });
  };

  const create = useMutation<{ data: ReadingPlanResource }, ApiError, CreateReadingPlanData>({
    mutationFn: (data) => readingPlansApi.create(data),
    onError: (e) => toast.error(t("reading_plans.messages.create_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("reading_plans.messages.create_success")); invalidate(); },
  });

  const update = useMutation<{ data: ReadingPlanResource }, ApiError, { id: string | number } & UpdateReadingPlanData>({
    mutationFn: ({ id, ...data }) => readingPlansApi.update(id, data),
    onError: (e) => toast.error(t("reading_plans.messages.update_error"), { description: e.message }),
    onSuccess: (_d, vars) => { toast.success(t("reading_plans.messages.update_success")); invalidate(vars.id); },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => readingPlansApi.delete(id),
    onError: (e) => toast.error(t("reading_plans.messages.delete_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("reading_plans.messages.delete_success")); invalidate(); },
  });

  const addDay = useMutation<{ data: ReadingPlanDayResource }, ApiError, { planId: string | number } & CreateReadingPlanDayData>({
    mutationFn: ({ planId, ...data }) => readingPlansApi.addDay(planId, data),
    onError: (e) => toast.error(t("reading_plans.messages.day_add_error"), { description: e.message }),
    onSuccess: (_d, vars) => { toast.success(t("reading_plans.messages.day_add_success")); invalidate(vars.planId); },
  });

  const removeDay = useMutation<void, ApiError, { planId: string | number; dayId: string | number }>({
    mutationFn: ({ planId, dayId }) => readingPlansApi.removeDay(planId, dayId),
    onError: (e) => toast.error(t("reading_plans.messages.day_remove_error"), { description: e.message }),
    onSuccess: (_d, vars) => { toast.success(t("reading_plans.messages.day_remove_success")); invalidate(vars.planId); },
  });

  return {
    create, update, destroy, addDay, removeDay,
    isLoading: create.isPending || update.isPending || destroy.isPending || addDay.isPending || removeDay.isPending,
  };
};
