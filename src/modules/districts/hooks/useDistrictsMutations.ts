import { useCreateDistrictMutation } from "./mutations/useCreateDistrictMutation";
import { useUpdateDistrictMutation } from "./mutations/useUpdateDistrictMutation";
import { useDeleteDistrictMutation } from "./mutations/useDeleteDistrictMutation";

export const useDistrictsMutations = () => {
  const create = useCreateDistrictMutation();
  const update = useUpdateDistrictMutation();
  const destroy = useDeleteDistrictMutation();

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
