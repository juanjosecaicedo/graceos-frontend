export const statisticsKeys = {
  all: ['statistics'] as const,
  statistics: () => [statisticsKeys.all, 'statistics'] as const,
  areaCharts: (filters?: Record<string, unknown>) => ['statistics', 'area-charts', filters] as const,
  areaChart: (chartKey: string, filters?: Record<string, unknown>) => ['statistics', 'area-charts', chartKey, filters] as const,
  recentActivities: ['recentActivities'] as const,
}