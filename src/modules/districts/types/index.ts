import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface DistrictAttributes {
  name: string
  description: string
  created_at: string
  updated_at: string
}

export type DistrictResource = ApiResource<DistrictAttributes>
export type DistrictsCollection = ApiCollection<DistrictAttributes>

export interface Filters extends BaseFilters {}

export interface CreateData {
  name: string
  description: string
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number
}
