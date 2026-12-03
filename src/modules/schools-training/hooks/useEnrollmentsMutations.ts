import { enrollmentsApi } from "@/modules/schools-training/api-client/enrollments";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CreateEnrollmentData, UpdateEnrollmentData } from "../types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useEnrollmentsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation({
    mutationFn: (data: CreateEnrollmentData) => enrollmentsApi.create(data),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.enrollment_create_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.enrollment_create_success"));
      queryClient.invalidateQueries({ queryKey: ["course-enrollments"] });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, ...data }: UpdateEnrollmentData) => enrollmentsApi.update(id, data),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.enrollment_update_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.enrollment_update_success"));
      queryClient.invalidateQueries({ queryKey: ["course-enrollments"] });
    },
  });

  const destroy = useMutation({
    mutationFn: (id: number | string) => enrollmentsApi.delete(id),
    onError: (error: ApiError) => {
      toast.error(t("schools-training.messages.enrollment_delete_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.enrollment_delete_success"));
      queryClient.invalidateQueries({ queryKey: ["course-enrollments"] });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
