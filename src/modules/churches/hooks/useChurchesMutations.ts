import { useCreateChurchMutation } from "./mutations/useCreateChurchMutation";
import { useUpdateChurchMutation } from "./mutations/useUpdateChurchMutation";
import { useDeleteChurchMutation } from "./mutations/useDeleteChurchMutation";

export const useChurchesMutations = () => {
  const create = useCreateChurchMutation();
  const update = useUpdateChurchMutation();
  const destroy = useDeleteChurchMutation();

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
