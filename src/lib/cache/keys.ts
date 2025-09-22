export const queryKeys = {
  users: {
    all: ['users'] as const,
    list: (page: number) => ['users', { page }] as const,
  }

}