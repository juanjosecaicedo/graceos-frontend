import { lessonsApi } from "@/modules/schools-training/api-client/lessons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { CourseLessonResource, CourseLessonsCollection, CreateLessonData, UpdateLessonData } from "../types";
import { toast } from "sonner";

type CreateContext = { previousLists: unknown; tempItem: CourseLessonResource }
type UpdateContext = { previousItem: unknown; previousLists: unknown; id: string | number }
type DeleteContext = UpdateContext

export const useLessonsMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: CourseLessonResource }, ApiError, CreateLessonData, CreateContext>({
    mutationFn: (data) => lessonsApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['course-lessons'] });
      const previousLists = queryClient.getQueryData<CourseLessonsCollection>(['course-lessons', 'index']);
      const tempItem: CourseLessonResource = {
        id: String(Date.now()),
        type: 'course_lessons',
        attributes: {
          ...newItem,
          content: newItem.content ?? null,
          video_url: newItem.video_url ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };
      queryClient.setQueriesData(
        { queryKey: ['course-lessons', 'index'], exact: false },
        (oldData: any) => {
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
        queryClient.setQueryData(['course-lessons', 'index'], context.previousLists);
      }
      toast.error('Error al crear la lección', { position: 'top-right', description: error.message });
    },
    onSuccess: (_data, newItem) => {
      toast.success('Lección creada correctamente', {
        description: `Nombre: ${newItem.name}`,
        position: 'top-right',
      });
      queryClient.invalidateQueries({ queryKey: ['course-lessons'] });
    },
  });

  const update = useMutation<{ data: CourseLessonResource }, ApiError, UpdateLessonData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateLessonData) => lessonsApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateLessonData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['course-lessons'] });
      const previousItem = queryClient.getQueryData<CourseLessonResource>(['course-lessons', id]);
      const previousLists = queryClient.getQueryData<CourseLessonsCollection>(['course-lessons', 'index']);
      queryClient.setQueriesData(
        { queryKey: ['course-lessons', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: CourseLessonResource) =>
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
        queryClient.setQueryData(['course-lessons', 'index'], context.previousLists);
      }
      toast.error('Error al actualizar la lección', { position: 'top-right', description: error.message });
    },
    onSuccess: (_data, newItem) => {
      toast.success('Lección actualizada correctamente', {
        description: `Nombre: ${newItem.name ?? ''}`,
        position: 'top-right',
      });
      queryClient.invalidateQueries({ queryKey: ['course-lessons'] });
    },
  });

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => lessonsApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['course-lessons'] });
      const previousLists = queryClient.getQueryData<CourseLessonsCollection>(['course-lessons', 'index']);
      const previousItem = queryClient.getQueryData<CourseLessonResource>(['course-lessons', id]);
      queryClient.setQueriesData(
        { queryKey: ['course-lessons', 'index'], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter((item: CourseLessonResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );
      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['course-lessons', 'index'], context.previousLists);
      }
      toast.error('Error al eliminar la lección', { position: 'top-right', description: error.message });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['course-lessons', id] });
      toast.success('Lección eliminada correctamente', { position: 'top-right' });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
