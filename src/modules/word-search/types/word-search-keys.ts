export const wordSearchKeys = {
  all: ["word-search"] as const,
  summary: () => ["word-search", "summary"] as const,
  worlds: () => ["word-search", "worlds"] as const,
  world: (id: string | number) => ["word-search", "worlds", id] as const,
  level: (id: string | number) => ["word-search", "levels", id] as const,
  themes: () => ["word-search", "themes"] as const,
  theme: (id: string | number) => ["word-search", "themes", id] as const,
};
