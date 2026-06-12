import { useQuery } from "@tanstack/react-query"
import { siigoKeys } from "@/lib/cache/siigo-keys"

export interface CostCenter {
  id: number
  code: string
  name: string
  active: boolean
}

async function fetchCostCenters(): Promise<CostCenter[]> {
  const res = await fetch("/api/siigo/cost-centers")
  if (!res.ok) throw new Error("Error al cargar los centros de costo")
  return res.json()
}

export function useCostCenters() {
  return useQuery({
    queryKey: siigoKeys.costCenters(),
    queryFn: fetchCostCenters,
    staleTime: 1000 * 60 * 10,
  })
}
