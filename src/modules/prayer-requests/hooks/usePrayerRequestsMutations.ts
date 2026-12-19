import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { prayerRequestsApi } from "../api-client/prayer-requests";
import {
  AnswerPrayerRequestData, CreatePrayerRequestData,
  ModeratePrayerRequestData, PrayerRequestResource,
  UpdatePrayerRequestData, prayerRequestKeys,
} from "../types";

export const usePrayerRequestsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidate = (id?: string | number) => {
    if (id !== undefined) {
      queryClient.invalidateQueries({ queryKey: prayerRequestKeys.detail(id) });
    }
    queryClient.invalidateQueries({ queryKey: prayerRequestKeys.lists() });
    queryClient.invalidateQueries({ queryKey: prayerRequestKeys.statistics() });
  };

  const create = useMutation<{ data: PrayerRequestResource }, ApiError, CreatePrayerRequestData>({
    mutationFn: (data) => prayerRequestsApi.create(data),
    onError: (err) => toast.error(t("prayer_requests.messages.create_error"), { description: err.message }),
    onSuccess: () => { toast.success(t("prayer_requests.messages.create_success")); invalidate(); },
  });

  const update = useMutation<{ data: PrayerRequestResource }, ApiError, { id: string | number } & UpdatePrayerRequestData>({
    mutationFn: ({ id, ...data }) => prayerRequestsApi.update(id, data),
    onError: (err) => toast.error(t("prayer_requests.messages.update_error"), { description: err.message }),
    onSuccess: (_data, vars) => { toast.success(t("prayer_requests.messages.update_success")); invalidate(vars.id); },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => prayerRequestsApi.delete(id),
    onError: (err) => toast.error(t("prayer_requests.messages.delete_error"), { description: err.message }),
    onSuccess: () => { toast.success(t("prayer_requests.messages.delete_success")); invalidate(); },
  });

  const moderate = useMutation<{ data: PrayerRequestResource }, ApiError, { id: string | number } & ModeratePrayerRequestData>({
    mutationFn: ({ id, action }) => prayerRequestsApi.moderate(id, { action }),
    onError: (err) => toast.error(t("prayer_requests.messages.moderate_error"), { description: err.message }),
    onSuccess: (_data, vars) => {
      toast.success(t(`prayer_requests.messages.moderate_${vars.action}_success`));
      invalidate(vars.id);
    },
  });

  const answer = useMutation<{ data: PrayerRequestResource }, ApiError, { id: string | number } & AnswerPrayerRequestData>({
    mutationFn: ({ id, ...data }) => prayerRequestsApi.answer(id, data),
    onError: (err) => toast.error(t("prayer_requests.messages.answer_error"), { description: err.message }),
    onSuccess: (_data, vars) => { toast.success(t("prayer_requests.messages.answer_success")); invalidate(vars.id); },
  });

  return {
    create, update, destroy, moderate, answer,
    isLoading: create.isPending || update.isPending || destroy.isPending || moderate.isPending || answer.isPending,
  };
};
