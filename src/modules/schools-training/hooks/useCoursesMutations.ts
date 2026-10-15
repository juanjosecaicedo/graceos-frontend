import { coursesApi } from "@/modules/schools-training/api-client/courses";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CourseResource, CoursesCollection, CreateCourseData, UpdateCourseData } from "../types";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = { previousLists: unknown; tempItem: CourseResource }
type UpdateContext = { previousItem: unknown; previousLists: unknown; id: string | number }
type DeleteContext = UpdateContext

export const useCoursesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: CourseResource }, ApiError, CreateCourseData, CreateContext>({
    mutationFn: (data) => coursesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['courses'] });
      const previousLists = queryClient.getQueryData<CoursesCollection>(['courses', 'index']);
      const tempItem: CourseResource = {
        id: String(Date.now()),
        type: 'courses',
        attributes: {
          ...newItem,
          description: newItem.description ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };
      queryClient.setQueriesData(
        { queryKey: ['courses', 'index'], exact: false },
        (oldData: CoursesCollection | undefined) => {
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
        queryClient.setQueryData(['courses', 'index'], context.previousLists);
      }
      toast.error(t("schools-training.messages.course_create_error"), { position: 'top-right', description: error.message });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("schools-training.messages.course_create_success"), {
        description: t("schools-training.messages.name_desc", { name: newItem.name }),
        position: 'top-right',
      });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });

  const update = useMutation<{ data: CourseResource }, ApiError, UpdateCourseData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateCourseData) => coursesApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateCourseData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['courses'] });
      const previousItem = queryClient.getQueryData<CourseResource>(['courses', id]);
      const previousLists = queryClient.getQueryData<CoursesCollection>(['courses', 'index']);
      queryClient.setQueriesData(
        { queryKey: ['courses', 'index'], exact: false },
        (oldData: CoursesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: CourseResource) =>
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
        queryClient.setQueryData(['courses', 'index'], context.previousLists);
      }
      toast.error(t("schools-training.messages.course_update_error"), { position: 'top-right', description: error.message });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("schools-training.messages.course_update_success"), {
        description: t("schools-training.messages.name_desc", { name: newItem.name ?? '' }),
        position: 'top-right',
      });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => coursesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['courses'] });
      const previousLists = queryClient.getQueryData<CoursesCollection>(['courses', 'index']);
      const previousItem = queryClient.getQueryData<CourseResource>(['courses', id]);
      queryClient.setQueriesData(
        { queryKey: ['courses', 'index'], exact: false },
        (oldData: CoursesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter((item: CourseResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );
      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['courses', 'index'], context.previousLists);
      }
      toast.error(t("schools-training.messages.course_delete_error"), { position: 'top-right', description: error.message });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['courses', id] });
      toast.success(t("schools-training.messages.course_delete_success"), { position: 'top-right' });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
