import type { ApiResource } from "@/types/Api";
import type { VisitType } from "@/modules/pastoral-visits/types";
import type { FamilyRelationship } from "./family";

export interface MemberParticipation {
  days: number;
  services_attended: number;
  /** Services of the member's church in the period, without cancelled ones. */
  services_held: number;
  events_attended: number;
  last_attendance_on: string | null;
}

export interface MemberTeam {
  id: number;
  name: string;
  is_leader: boolean;
}

export interface MemberCareItem {
  type: "visit" | "appointment";
  id: number;
  visit_type: VisitType | null;
  /** Category of the appointment. */
  title: string | null;
  at: string | null;
  assignee: string | null;
  outcome: string | null;
}

export interface MemberCare {
  next: MemberCareItem | null;
  last: MemberCareItem | null;
  /** Requested or overdue visits nobody has carried out yet. */
  pending_visits: number;
}

/** Each block is null when the user has no permission to see its records. */
export interface MemberSummaryAttributes {
  participation: MemberParticipation | null;
  teams: MemberTeam[] | null;
  care: MemberCare | null;
}

export type MemberSummaryResponse = { data: ApiResource<MemberSummaryAttributes> };

export const ACTIVITY_CATEGORIES = ["attendance", "care", "milestone"] as const;
export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

export interface MemberActivityAttributes {
  category: ActivityCategory;
  type: string;
  date: string;
  title: string | null;
  detail: string | null;
  person: string | null;
}

export type MemberActivityResource = ApiResource<MemberActivityAttributes>;

export interface MemberActivityResponse {
  data: MemberActivityResource[];
  meta: { has_more: boolean };
}

export interface MemberActivityFilters extends Record<string, unknown> {
  category?: ActivityCategory;
  limit: number;
}

export interface LinkFamilyData {
  relative_member_id: number;
  relationship: Exclude<FamilyRelationship, "head">;
}
