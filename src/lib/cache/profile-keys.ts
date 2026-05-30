export const profileKeys = {
  all: ['profile'] as const,
  detail: () => [...profileKeys.all, 'detail'] as const,
  sessions: () => [...profileKeys.all, 'sessions'] as const,
}
