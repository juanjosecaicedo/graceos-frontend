import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { kidRoomsApi } from "../api-client/kid-rooms";
import { KidRoomCollection, KidRoomData, KidRoomResource, kidRoomKeys, kidsCheckinKeys } from "../types";

type Lists = [readonly unknown[], KidRoomCollection | undefined][];

export const useKidRoomsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: kidRoomKeys.lists() });
    queryClient.invalidateQueries({ queryKey: kidsCheckinKeys.all });
  };

  const create = useMutation<{ data: KidRoomResource }, ApiError, KidRoomData>({
    mutationFn: (data) => kidRoomsApi.create(data),
    onError: (err) => toast.error(t("kids_checkin.rooms.save_error"), { description: err.message }),
    onSuccess: () => { toast.success(t("kids_checkin.rooms.created")); invalidate(); },
  });

  const update = useMutation<{ data: KidRoomResource }, ApiError, { id: string | number; data: KidRoomData }>({
    mutationFn: ({ id, data }) => kidRoomsApi.update(id, data),
    onError: (err) => toast.error(t("kids_checkin.rooms.save_error"), { description: err.message }),
    onSuccess: (res, { id }) => {
      toast.success(t("kids_checkin.rooms.updated"));
      queryClient.setQueryData(kidRoomKeys.detail(id), res);
      invalidate();
    },
  });

  const remove = useMutation<unknown, ApiError, string | number, { previous: Lists }>({
    mutationFn: (id) => kidRoomsApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: kidRoomKeys.lists() });
      const previous = queryClient.getQueriesData<KidRoomCollection>({ queryKey: kidRoomKeys.lists() });
      queryClient.setQueriesData<KidRoomCollection>({ queryKey: kidRoomKeys.lists() }, (old) =>
        old && { ...old, data: old.data.filter((room) => String(room.id) !== String(id)) });
      return { previous };
    },
    onError: (err, _id, ctx) => {
      ctx?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(t("kids_checkin.rooms.delete_error"), { description: err.message });
    },
    onSuccess: () => { toast.success(t("kids_checkin.rooms.deleted")); invalidate(); },
  });

  return { create, update, remove };
};
