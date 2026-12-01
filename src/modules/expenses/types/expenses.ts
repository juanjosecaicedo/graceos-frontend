import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface ExpenseChurchData {
  name: string;
  address: string;
  email?: string;
}

export interface ExpenseCategoryData {
  name: string;
  color: string;
}

export interface ExpenseAttributes {
  name: string;
  amount: string;
  date: string;
  category_id: number;
  church_id: number;
  status?: string;
  provider_expense_id: string | null;
  church: { data: ExpenseChurchData };
  category: { data: ExpenseCategoryData };
  created_at: string;
  updated_at: string;
}

export interface ExpensesMeta {
  total_expenses: string;
  current_month: string;
  records_of_the_month: number;
}

export type ExpenseResource = ApiResource<ExpenseAttributes>;
export type ExpensesCollection = ApiCollection<ExpenseAttributes, ExpensesMeta>;

export interface Filters extends BaseFilters {
  church_id?: number;
  category_id?: number;
  uninvoiced?: boolean;
}

export interface CreateData {
  name: string;
  amount: number;
  date: string;
  category_id: number;
  church_id: number;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
