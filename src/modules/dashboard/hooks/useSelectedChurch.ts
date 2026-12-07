import { useDashboardScope } from "./useDashboardScope"
import { useUserChurches } from "./useDashboardData"

/** Sede elegida, descartando una guardada que el usuario ya no puede ver. */
export function useSelectedChurch() {
  const { churchId, setChurchId } = useDashboardScope()
  const { data } = useUserChurches()
  const church = data?.data.find((item) => item.id === churchId)

  return { church, churchId: church?.id, churches: data, setChurchId }
}
