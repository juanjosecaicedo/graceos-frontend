import { ChurchAttributes } from "@/modules/churches/types";
import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface ServiceAttributes {
  name: string;
  start_time: string;
  end_time: string;
  day: number;
  church_id: number;
  description?: string;
  expected_attendees?: number;
  church?: {
    data: Pick<ChurchAttributes, "name" | "address" | "email">;
  };
  created_at: string;
  updated_at: string;
}

export type ServiceResource = ApiResource<ServiceAttributes>;
export type ServicesCollection = ApiCollection<ServiceAttributes>;
export interface Filters extends BaseFilters {
  church_id?: number;
  day?: number;
}

export interface CreateData {
  name: string;
  start_time: string;
  end_time: string;
  day: number;
  church_id: number;
  description?: string;
  expected_attendees?: number;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
