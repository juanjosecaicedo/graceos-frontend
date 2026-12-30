import { ChurchAttributes } from "@/modules/churches/types";
import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";
import type { MemberAvatarType } from "./avatar";

export interface MemberAttributes {
  first_name: string;
  last_name: string;
  full_name: string;
  document_type: string | null;
  document_number: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  occupation: string | null;
  birth_date: string | null;
  gender: string | null;
  marital_status: MaritalStatus | null;
  membership_date: string;
  made_decision?: boolean;
  decision_date?: string | null;
  baptized: boolean;
  baptism_date: string | null;
  is_pastor: boolean;
  spiritual_level: string | null;
  skills: string[] | string | null;
  availability: string[] | string | null;
  emergency_contact: string | Record<string, string> | null;
  status: string;
  notes: string | null;
  color: string;
  avatar_type: MemberAvatarType;
  avatar_url: string | null;
  avatar_preset: string | null;
  avatar_updated_at: string | null;
  church_id: number | null;
  church: { data: Pick<ChurchAttributes, "name" | "address" | "email"> };
  is_visitor: boolean;
  created_at: string;
  updated_at: string;
}

export interface MembersMeta {
  total_members: number;
  active_members: number;
  inactive_members: number;
  total_employees?: number;
  new_believers: number;
}

export type MemberResource = ApiResource<MemberAttributes>;
export type MembersCollection = ApiCollection<MemberAttributes, MembersMeta>;
export type DocumentTypes = "national_id" | "passport" | "foreign_id" | "identity_card" | "other";

export const MARITAL_STATUS_VALUES = ["single", "married", "divorced", "widowed", "free_union"] as const;
export type MaritalStatus = (typeof MARITAL_STATUS_VALUES)[number];

export interface Filters extends BaseFilters {
  status?: string;
  spiritual_level?: string;
  church_id?: number;
  is_visitor?: boolean;
  is_pastor?: boolean;
  avatar_type?: string;
}

export interface CreateData {
  first_name: string;
  last_name: string;
  membership_date: string;
  document_type?: string;
  document_number?: string;
  email?: string;
  phone?: string;
  address?: string;
  birth_date?: string;
  gender?: string;
  marital_status?: MaritalStatus | null;
  made_decision?: boolean;
  decision_date?: string;
  baptized?: boolean;
  baptism_date?: string;
  is_pastor?: boolean;
  spiritual_level?: string | null;
  skills?: string | string[];
  availability?: string | string[];
  emergency_contact?: string | Record<string, string> | null;
  status?: string;
  notes?: string;
  color?: string;
  church_id?: number | null;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}

export interface AvailableMember {
  id: string;
  first_name: string;
  last_name: string;
  full_name?: string;
  email: string | null;
  color?: string;
}

export * from "./visitors";
