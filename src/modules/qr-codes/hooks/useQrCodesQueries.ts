import { qrCodesApi } from "@/modules/qr-codes/api-client/qr-codes"
import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { Filters, QrCodesCollection } from "../types"
import { ApiError } from "@/types/Api"

export const useMyQrCodes = (
  filters: Filters = {},
  options?: Omit<UseQueryOptions<QrCodesCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['qr-codes', 'mine', filters],
    queryFn: () => qrCodesApi.mine(filters),
    meta: {
      tags: ['qr-codes'],
      errorMessage: 'Error al obtener los códigos QR',
    },
    ...options,
  })
}
