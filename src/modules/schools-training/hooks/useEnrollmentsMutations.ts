import { enrollmentsApi } from "@/modules/schools-training/api-client/enrollments";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CourseEnrollmentResource, CourseEnrollmentsCollection, CreateEnrollmentData, UpdateEnrollmentData } from "../types";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = { previousLists: unknown; tempItem: CourseEnrollmentResource }
type UpdateContext = { previousItem: unknown; previousLists: unknown; id: string | number }
type DeleteContext = UpdateContext

export const useEnrollmentsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: CourseEnrollmentResource }, ApiError, CreateEnrollmentData, CreateContext>({
    mutationFn: (data) => enrollmentsApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['course-enrollments'] });
      const previousLists = queryClient.getQueryData<CourseEnrollmentsCollection>(['course-enrollments', 'index']);
      const tempItem: CourseEnrollmentResource = {
        id: String(Date.now()),
        type: 'course_enrollments',
        attributes: {
          ...newItem,
          progress: String(newItem.progress),
          completed_at: newItem.completed_at ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };
      queryClient.setQueriesData(
        { queryKey: ['course-enrollments', 'index'], exact: false },
        (oldData: CourseEnrollmentsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 0) + 1 },
          };
        }
      );
      return { previousLists, tempItem };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['course-enrollments', 'index'], context.previousLists);
      }
      toast.error(t("schools-training.messages.enrollment_create_error"), { position: 'top-right', description: error.message });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.enrollment_create_success"), { position: 'top-right' });
      queryClient.invalidateQueries({ queryKey: ['course-enrollments'] });
    },
  });

  const update = useMutation<{ data: CourseEnrollmentResource }, ApiError, UpdateEnrollmentData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateEnrollmentData) => enrollmentsApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateEnrollmentData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['course-enrollments'] });
      const previousItem = queryClient.getQueryData<CourseEnrollmentResource>(['course-enrollments', id]);
      const previousLists = queryClient.getQueryData<CourseEnrollmentsCollection>(['course-enrollments', 'index']);
      queryClient.setQueriesData(
        { queryKey: ['course-enrollments', 'index'], exact: false },
        (oldData: CourseEnrollmentsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: CourseEnrollmentResource) =>
              item.id === String(id)
                ? { ...item, attributes: { ...item.attributes, ...data, updated_at: new Date().toISOString() } }
                : item
            ),
          };
        }
      );
      return { previousItem, previousLists, id: id! };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['course-enrollments', 'index'], context.previousLists);
      }
      toast.error(t("schools-training.messages.enrollment_update_error"), { position: 'top-right', description: error.message });
    },
    onSuccess: () => {
      toast.success(t("schools-training.messages.enrollment_update_success"), { position: 'top-right' });
      queryClient.invalidateQueries({ queryKey: ['course-enrollments'] });
    },
  });

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => enrollmentsApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['course-enrollments'] });
      const previousLists = queryClient.getQueryData<CourseEnrollmentsCollection>(['course-enrollments', 'index']);
      const previousItem = queryClient.getQueryData<CourseEnrollmentResource>(['course-enrollments', id]);
      queryClient.setQueriesData(
        { queryKey: ['course-enrollments', 'index'], exact: false },
        (oldData: CourseEnrollmentsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter((item: CourseEnrollmentResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );
      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['course-enrollments', 'index'], context.previousLists);
      }
      toast.error(t("schools-training.messages.enrollment_delete_error"), { position: 'top-right', description: error.message });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['course-enrollments', id] });
      toast.success(t("schools-training.messages.enrollment_delete_success"), { position: 'top-right' });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
