import { WorshipPlanAssignment } from "../types";

export interface DeduplicatedPlanMember {
  member_id: number;
  full_name: string;
  positions: string[];
  label: string;
}

export function deduplicatePlanMembers(
  assignments: WorshipPlanAssignment[],
): DeduplicatedPlanMember[] {
  const map = new Map<number, { full_name: string; positions: Set<string> }>();
  for (const a of assignments) {
    if (a.status === "declined") continue;
    const entry = map.get(a.member_id);
    if (entry) {
      if (a.position_name) entry.positions.add(a.position_name);
    } else {
      map.set(a.member_id, {
        full_name: a.full_name,
        positions: new Set(a.position_name ? [a.position_name] : []),
      });
    }
  }
  return Array.from(map.entries()).map(([member_id, v]) => {
    const positions = Array.from(v.positions);
    return {
      member_id,
      full_name: v.full_name,
      positions,
      label: positions.length > 0 ? `${v.full_name} (${positions.join(", ")})` : v.full_name,
    };
  });
}
