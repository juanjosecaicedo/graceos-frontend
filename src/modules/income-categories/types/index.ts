import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface IncomeCategoryAttributes {
  name: string;
  description: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export type IncomeCategoryResource = ApiResource<IncomeCategoryAttributes>;
export type IncomeCategoriesCollection = ApiCollection<IncomeCategoryAttributes>;

export interface Filters extends BaseFilters {}

export interface CreateData {
  name: string;
  description?: string;
  color: string;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
