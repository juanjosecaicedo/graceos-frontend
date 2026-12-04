export const aiKeys = {
  all: ["ai"] as const,
  settings: () => ["ai", "settings"] as const,
  status: () => ["ai", "status"] as const,
  generations: () => ["ai", "generations"] as const,
  generation: (id: string) => ["ai", "generations", id] as const,
};
