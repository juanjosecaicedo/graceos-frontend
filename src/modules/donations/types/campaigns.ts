import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface CampaignAttributes {
  name: string;
  description: string;
  goal: string;
  start_date: string;
  end_date: string;
  category_id: number;
  church_id: number;
  progress: string;
  donors: number;
  collected: string;
  created_at: string;
  updated_at: string;
}

export interface DonationCategoryAttributes {
  name: string;
  color: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export type CampaignResource = ApiResource<CampaignAttributes>;
export type CampaignsCollection = ApiCollection<CampaignAttributes>;

export type DonationCategoryResource = ApiResource<DonationCategoryAttributes>;
export type DonationCategoriesCollection = ApiCollection<DonationCategoryAttributes>;

export interface CampaignFilters extends BaseFilters {
  church_id?: number;
  category_id?: number;
}

export interface CreateCampaignData {
  name: string;
  description: string;
  goal: number;
  start_date: string;
  end_date: string;
  category_id?: number;
  church_id?: number | null;
}

export interface UpdateCampaignData extends Partial<CreateCampaignData> {
  id: string | number;
}
