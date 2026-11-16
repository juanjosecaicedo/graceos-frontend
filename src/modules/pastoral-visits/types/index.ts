import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export type VisitType = "home_visit" | "hospital" | "phone_call" | "counseling";
export type VisitReason = "absence_alert" | "new_member" | "illness" | "bereavement" | "requested" | "other";
export type VisitStatus = "pending" | "scheduled" | "completed" | "cancelled";

interface VisitMember {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  phone?: string | null;
  address?: string | null;
}

export interface PastoralVisitAttributes {
  church_id: number;
  member_id: number;
  assigned_member_id: number | null;
  visit_type: VisitType;
  reason: VisitReason;
  status: VisitStatus;
  scheduled_at: string | null;
  completed_at: string | null;
  notes: string | null;
  outcome: string | null;
  member?: VisitMember | null;
  assigned_member?: VisitMember | null;
  created_at: string;
  updated_at: string;
}

export type PastoralVisitResource = ApiResource<PastoralVisitAttributes>;
export type PastoralVisitsCollection = ApiCollection<PastoralVisitAttributes, ApiMeta<PastoralVisitResource>>;

export interface PastoralVisitFilters extends Record<string, unknown> {
  church_id?: number;
  status?: VisitStatus;
  reason?: VisitReason;
  visit_type?: VisitType;
  page?: number;
  per_page?: number;
}

export interface CreatePastoralVisitData {
  member_id: number;
  assigned_member_id?: number | null;
  visit_type: VisitType;
  reason: VisitReason;
  scheduled_at?: string | null;
  notes?: string | null;
}

export interface CompletePastoralVisitData {
  outcome?: string | null;
  notes?: string | null;
}

export const pastoralVisitKeys = {
  all: ["pastoral-visits"] as const,
  lists: () => ["pastoral-visits", "lists"] as const,
  list: (f: PastoralVisitFilters) => ["pastoral-visits", "lists", f] as const,
};
