export const dashboardKeys = {
  all: ["dashboard"] as const,
  churches: () => ["dashboard", "churches"] as const,
  alerts: (churchId?: number) => ["dashboard", "alerts", churchId ?? null] as const,
}
