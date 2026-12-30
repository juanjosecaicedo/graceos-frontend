import { ApiResource } from "@/types/Api";

export interface MemberPreferencesData {
  notify_push: boolean;
  notify_whatsapp: boolean;
  notify_email: boolean;
  show_birthday_in_community: boolean;
  preferred_language: "es" | "en" | string;
}

export type FamilyRelationship =
  | "head"
  | "spouse"
  | "child"
  | "parent"
  | "sibling"
  | "other";

export interface FamilyMemberItem {
  id: number;
  member_id: number;
  relationship: FamilyRelationship;
  is_primary_contact: boolean;
  member?: {
    id: number;
    first_name: string;
    last_name: string;
    full_name: string;
    color?: string;
    avatar_url?: string | null;
  } | null;
}

export interface FamilyAttributes {
  name: string;
  head_member_id: number | null;
  address: string | null;
  members?: FamilyMemberItem[];
}

export type FamilyResource = ApiResource<FamilyAttributes>;

export interface MemberFamilyAndPreferencesResponse {
  data: {
    member_id: number;
    preferences: MemberPreferencesData;
    /** The resource comes nested in its own "data". */
    family: { data: FamilyResource } | null;
  };
}
