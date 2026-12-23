export const newsKeys = {
  all: ["news"] as const,
  infinite: () => ["news", "infinite"] as const,
  detail: (id: string | number) => ["news", id] as const,
  summary: () => ["news", "summary"] as const,
  comments: (id: string | number) => ["news", "comments", String(id)] as const,
};
