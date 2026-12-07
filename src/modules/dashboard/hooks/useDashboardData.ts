import { useQuery } from "@tanstack/react-query"
import { dashboardApi } from "../api-client/dashboard"
import { dashboardKeys } from "../types/dashboard-keys"

export const useUserChurches = () =>
  useQuery({ queryKey: dashboardKeys.churches(), queryFn: () => dashboardApi.getUserChurches() })

export const useDashboardAlerts = (churchId?: number) =>
  useQuery({ queryKey: dashboardKeys.alerts(churchId), queryFn: () => dashboardApi.getAlerts(churchId) })
