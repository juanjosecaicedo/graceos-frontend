import type { MemberActivityFilters } from "./profile";

/** Under "members", so changing a member refreshes the profile too. */
export const memberProfileKeys = {
  show: (id: string) => ["members", "show", id] as const,
  family: (id: string) => ["members", id, "family"] as const,
  summary: (id: string) => ["members", id, "summary"] as const,
  activity: (id: string, filters: MemberActivityFilters) => ["members", id, "activity", filters] as const,
};
