import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface DonationMemberData {
  avatar_url?: string | null;
  color?: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
}

export interface DonationAttributes {
  amount: string;
  date: string;
  donor: string;
  note: string;
  type: "anonymous" | "identified" | "member";
  campaign_id: number;
  member_id: number | null;
  member?: { data: DonationMemberData };
  created_at: string;
  updated_at: string;
}

export interface DonationsMeta {
  total_donations: string;
  monthly_income: string;
}

export type DonationResource = ApiResource<DonationAttributes>;
export type DonationsCollection = ApiCollection<DonationAttributes, DonationsMeta>;

export interface Filters extends BaseFilters {
  campaign_id?: number;
  member_id?: number;
}

export interface CreateData {
  amount: number;
  date: string;
  donor?: string;
  note?: string;
  type: "anonymous" | "identified" | "member";
  campaign_id: number;
  member_id?: number | null;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
