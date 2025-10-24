import {useMutation, useQueryClient} from "@tanstack/react-query";
import {districtChurchApi} from "@/lib/api/districtChurch";
import {districtKeys} from "@/lib/cache/districts-keys";
import {toast} from "sonner";

export type AssignDistrictChurchesInput = {
  districtId: number,
  churchIds: number[],
}

export const useAssignDistrictChurches = () => {
  const queryClient = useQueryClient()

  const mutation = useMutation<any, Error, AssignDistrictChurchesInput>({
    mutationFn: (data) => districtChurchApi.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: districtKeys.lists() })
      toast.success('Iglesias asignadas', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al asignar iglesias', { position: 'top-right', description: error.message })
    }
  })

  return {
    assign: mutation,
    isLoading: mutation.isPending,
  }
}
