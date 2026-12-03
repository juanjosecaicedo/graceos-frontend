import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { courseAssessmentsApi } from "../api-client/assessments";
import { assessmentKeys, CourseAssessmentResource, CourseAssessmentsCollection, SaveCourseAssessmentData } from "../types";

type ListSnapshot = [readonly unknown[], CourseAssessmentsCollection | undefined][];

export const useAssessmentsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const toastOpts = { position: "top-right" as const };
  const invalidate = () => queryClient.invalidateQueries({ queryKey: assessmentKeys.all });
  const fail = (key: string) => (e: ApiError) => toast.error(t(key), { ...toastOpts, description: e.message });

  const create = useMutation<{ data: CourseAssessmentResource }, ApiError, SaveCourseAssessmentData>({
    mutationFn: (data) => courseAssessmentsApi.create(data),
    onError: fail("schools.assessments.messages.create_error"),
    onSuccess: () => { toast.success(t("schools.assessments.messages.create_success"), toastOpts); invalidate(); },
  });

  const update = useMutation<{ data: CourseAssessmentResource }, ApiError, { id: string | number; data: Partial<SaveCourseAssessmentData> }>({
    mutationFn: ({ id, data }) => courseAssessmentsApi.update(id, data),
    onError: fail("schools.assessments.messages.update_error"),
    onSuccess: () => { toast.success(t("schools.assessments.messages.update_success"), toastOpts); invalidate(); },
  });

  const destroy = useMutation<void, ApiError, string | number, { previous: ListSnapshot }>({
    mutationFn: (id) => courseAssessmentsApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: assessmentKeys.lists() });
      const previous = queryClient.getQueriesData<CourseAssessmentsCollection>({ queryKey: assessmentKeys.lists() });
      queryClient.setQueriesData<CourseAssessmentsCollection>({ queryKey: assessmentKeys.lists() }, (old) =>
        old ? { ...old, data: old.data.filter((item) => item.id !== String(id)) } : old,
      );
      return { previous };
    },
    onError: (e, _id, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      fail("schools.assessments.messages.delete_error")(e);
    },
    onSuccess: () => { toast.success(t("schools.assessments.messages.delete_success"), toastOpts); invalidate(); },
  });

  const resetAttempt = useMutation<{ message: string }, ApiError, { id: string | number; attemptId: number }>({
    mutationFn: ({ id, attemptId }) => courseAssessmentsApi.resetAttempt(id, attemptId),
    onError: fail("schools.assessments.messages.reset_error"),
    onSuccess: () => { toast.success(t("schools.assessments.messages.reset_success"), toastOpts); invalidate(); },
  });

  return { create, update, destroy, resetAttempt };
};
