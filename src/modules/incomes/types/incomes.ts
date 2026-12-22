import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface IncomesMetaExtras {
  total_revenue: string;
  current_month: string;
  records_of_the_month: number;
}

export interface IncomeMemberData {
  avatar_url?: string | null;
  color?: string | null;
  first_name: string;
  last_name: string;
  document_number?: string;
  email: string;
  phone: string;
  address: string;
}

export interface IncomeCategoryAttributes {
  name: string;
  description: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface IncomeCategoryData {
  id: string;
  type: string;
  attributes: IncomeCategoryAttributes;
}

export interface IncomeChurchData {
  name: string;
  address: string;
  email?: string;
}

export interface IncomeAttributes {
  name: string;
  amount: string;
  donor: string | null;
  date: string;
  category_id: number;
  member_id: number | null;
  memeber: { data: IncomeMemberData } | null;
  category: { data: IncomeCategoryData };
  church_id: number;
  church: { data: IncomeChurchData };
  status: string;
  provider_income_id: string | null;
  created_at: string;
  updated_at: string;
}

export type IncomeResource = ApiResource<IncomeAttributes>;
export type IncomesCollection = ApiCollection<IncomeAttributes, IncomesMetaExtras>;

export interface Filters extends BaseFilters {
  church_id?: number;
  uninvoiced?: boolean;
}

export interface CreateData {
  name: string;
  amount: number;
  donor?: string;
  date: string;
  category_id: number;
  member_id?: number;
  church_id: number;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}

export interface BulkIncomeItem {
  donor?: string;
  member_id?: number;
  amount: number;
  date: string;
}

export interface CreateBulkData {
  name: string;
  church_id: number;
  category_id: number;
  incomes: BulkIncomeItem[];
}
