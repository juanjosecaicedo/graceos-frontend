export const notificationKeys = {
  all: ['notifications'] as const,
  lists: () => ['notifications', 'lists'] as const,
  list: (page: number) => ['notifications', 'lists', page] as const,
  recipients: () => ['notifications', 'recipients'] as const,
}
