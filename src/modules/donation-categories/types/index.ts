import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface DonationCategoryAttributes {
  name: string;
  description: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export type DonationCategoryResource = ApiResource<DonationCategoryAttributes>;
export type DonationCategoriesCollection = ApiCollection<DonationCategoryAttributes>;

export interface Filters extends BaseFilters {}

export interface CreateData {
  name: string;
  description?: string;
  color: string;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
