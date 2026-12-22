export const settingsKeys = {
  all: ['settings-page'] as const,
  church: () => [...settingsKeys.all, 'church'] as const,
  membership: () => [...settingsKeys.all, 'membership'] as const,
  dashboard: () => [...settingsKeys.all, 'dashboard'] as const,
  finance: () => [...settingsKeys.all, 'finance'] as const,
  notifications: () => [...settingsKeys.all, 'notifications'] as const,
  security: () => [...settingsKeys.all, 'security'] as const,
  chat: () => [...settingsKeys.all, 'chat'] as const,
  prayerWall: () => [...settingsKeys.all, 'prayer-wall'] as const,
  testimonies: () => [...settingsKeys.all, 'testimonies'] as const,
}
