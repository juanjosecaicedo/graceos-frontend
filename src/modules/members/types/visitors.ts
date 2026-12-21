import type { ApiCollection, ApiResource } from "@/types/Api";
import type { MemberAttributes } from "./members";

export type VisitorCreateData = Pick<
  MemberAttributes,
  | "first_name"
  | "last_name"
  | "email"
  | "phone"
  | "address"
  | "birth_date"
  | "gender"
  | "marital_status"
  | "membership_date"
  | "document_type"
  | "document_number"
  | "church_id"
>;

export type FollowUpMethod = "phone_call" | "whatsapp" | "visit" | "email" | "in_person";
export type FollowUpOutcome = "no_answer" | "interested" | "not_interested" | "will_return" | "converted";

export interface VisitorFollowUpAttributes {
  member_id: number;
  followed_by: number;
  followed_by_member?: { id: number; full_name: string; color?: string | null };
  followup_date: string;
  method: FollowUpMethod;
  outcome: FollowUpOutcome;
  notes: string | null;
  next_followup_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface VisitorFollowUpCreateData {
  followed_by: number;
  followup_date: string;
  method: FollowUpMethod;
  outcome: FollowUpOutcome;
  notes?: string;
  next_followup_date?: string;
}

export interface VisitorFollowUpUpdateData extends Partial<VisitorFollowUpCreateData> {
  id: string | number;
}

export type VisitorFollowUpResource = ApiResource<VisitorFollowUpAttributes>;
export type VisitorFollowUpsCollection = ApiCollection<VisitorFollowUpAttributes>;

export interface MemberLookupData {
  avatar_url?: string | null;
  id: number | string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  document_type: string;
  document_number: string;
  church_id: number | string | null;
  color?: string | null;
  is_employee?: boolean;
  employee_id?: number | null;
  is_pastor?: boolean;
  pastor_id?: number | null;
}

export interface MemberLookupResponse {
  data: MemberLookupData;
}

