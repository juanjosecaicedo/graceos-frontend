export const statisticsKeys = {
  all: ['statistics'] as const,
  statistics: () => [statisticsKeys.all, 'statistics'] as const,

  recentActivities: ['recentActivities'] as const,
}