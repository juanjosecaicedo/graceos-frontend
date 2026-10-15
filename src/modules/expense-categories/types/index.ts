import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface ExpenseCategoryAttributes {
  name: string;
  description: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export type ExpenseCategoryResource = ApiResource<ExpenseCategoryAttributes>;
export type ExpenseCategoriesCollection = ApiCollection<ExpenseCategoryAttributes>;

export interface Filters extends BaseFilters {}

export interface CreateData {
  name: string;
  description?: string;
  color: string;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
